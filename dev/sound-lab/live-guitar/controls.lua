-- Included after session.lua. The same plugin instance serves its editor and the desk.
local knobLabels={"Gain","Bass","Middle","Treble","Presence","Master"}
local function ampRow(prefix,suffixes,labels)
  local row={labels=labels or knobLabels}
  for k,suffix in pairs(suffixes or knobLabels) do
    if suffix then row[k]=prefix.." "..suffix end
  end
  return row
end
local threeInOne=ampRow("Three-In-One",
  {"Amp Gain","EQ Lo Gain","EQ Lo-Mid Gain","EQ Hi-Mid Gain","EQ Hi Gain","Amp Output"},
  {"Gain","EQ Lo","Lo-Mid","Hi-Mid","EQ Hi","Output"})
local ampRows={
  ["John Mayer X"]={
    ["Three-In-One"]=threeInOne,
    ["Smooth Operator"]=ampRow("Smooth Operator",
      {"Volume","Bass",false,"Treble",false,"Output"},
      {"Volume","Bass","Middle","Treble","Presence","Output"}),
    ["Headroom Hero"]=ampRow("Headroom Hero",{"Gain","Bass","Middle","Treble",false,"Master"}),
    ["Signature 83"]=ampRow("Signature 83",{"Gain","Bass","Mid","Treble","Presence","Master"})
  },
  ["Misha Mansoor X"]={
    Clean=ampRow("Clean Amp"), Rhythm=ampRow("Rhythm Amp"),
    Lead=ampRow("Lead Amp",{"Gain","Bass","Mid","Treble","Presence","Master"})
  },
  ["Petrucci X"]={
    Piezo=ampRow("Piezo Amp",{"Body","Bass","Middle","Treble","Presence","Output"},
      {"Body","Bass","Middle","Treble","Presence","Output"}),
    Clean=ampRow("Clean Amp"), Rhythm=ampRow("Rhythm Amp"), Lead=ampRow("Lead Amp")
  },
  Gojira={
    ["CLN Amp"]=ampRow("CLN Amp",{"Gain","Bass","Mid","Treble",false,"Level"},
      {"Gain","Bass","Middle","Treble","Presence","Level"}),
    ["RUST Amp"]=ampRow("RUST Amp",{"Gain","Low","Mid","High","Presence","Master"}),
    ["HOT Amp"]=ampRow("HOT Amp",{"Gain","Low","Mid","High","Presence","Master"})
  }
}

local function normalized(x)
  return type(x)=="number" and x>=0 and x<=1
end
local function exactParam(v,p,name)
  if type(p)~="number" then return false end
  local ok,found=R.TrackFX_GetParamName(v.t,ampFx,p,"")
  return ok and found==name
end
local function samePlugin(v,m)
  if not m or not available(v) then return false end
  local ok,label=R.TrackFX_GetFXName(v.t,ampFx,"")
  return ok and label==m.plugin and R.TrackFX_GetNumParams(v.t,ampFx)==m.count
end

local function mapControls(v,i)
  local rows=ampRows[names[i]]
  if not rows or not available(v) then return false end
  if v.knobs then return v.knobs.rows==rows and samePlugin(v,v.knobs) end
  local m={rows=rows,plugin="VST3: Archetype "..names[i].." (Neural DSP)",
    section=names[i]=="Gojira" and "Amp Section Active" or "Active Amp Section",
    count=R.TrackFX_GetNumParams(v.t,ampFx),index={},bypass={},original={},edits={}}
  if not samePlugin(v,m) then return false end
  -- Index once. Duplicate names are ambiguous except for the two independent
  -- read-only bypass checks (plugin and host). Never write either one.
  for p=0,m.count-1 do
    local ok,name=R.TrackFX_GetParamName(v.t,ampFx,p,"")
    if ok and name=="Bypass" then m.bypass[#m.bypass+1]=p
    elseif ok and name~="" then
      if m.index[name]==nil then m.index[name]=p else m.index[name]=false end
    end
  end
  -- Capture every supported channel at startup, including inactive channels.
  for _,row in pairs(rows) do
    for k=1,6 do
      local name=row[k]
      local p=m.index[name]
      if p then
        local x=R.TrackFX_GetParamNormalized(v.t,ampFx,p)
        if normalized(x) then m.original[name]=x end
      end
    end
  end
  v.knobs=m
  return true
end

local function activeControls(v)
  local m=v and v.knobs
  if not samePlugin(v,m) or not exactParam(v,m.index["Amp Type"],"Amp Type") then return nil,"" end
  local ok,kind=R.TrackFX_GetFormattedParamValue(v.t,ampFx,m.index["Amp Type"],"")
  if not ok or not kind then return nil,"" end
  local row=m.rows[kind]
  if not row then return nil,kind end
  local function value(name,p)
    p=p or m.index[name]
    if not exactParam(v,p,name) then return nil end
    local x=R.TrackFX_GetParamNormalized(v.t,ampFx,p)
    if normalized(x) then return x end
  end
  if #m.bypass==0 or value(m.section)~=1 or (value("Wet") or 0)==0 or value("Delta")~=0 then
    return row,kind,false,false
  end
  for _,p in ipairs(m.bypass) do
    if value("Bypass",p)~=0 then return row,kind,false,false end
  end
  local eq=row~=threeInOne or (value("Active EQ & Comp Section")==1 and value("Three-In-One EQ Active")==1)
  return row,kind,true,eq
end

local function readControls(v)
  local row,kind,on,eq=activeControls(v)
  local list={}
  for k=1,6 do
    local name=row and row[k]
    local c={label=(row and row.labels or knobLabels)[k],name=name,enabled=false,text="—"}
    if on and name and (eq or k==1 or k==6) and v.knobs.original[name]~=nil then
      local p=v.knobs.index[name]
      if exactParam(v,p,name) then
        local x=R.TrackFX_GetParamNormalized(v.t,ampFx,p)
        local ok,text=R.TrackFX_GetFormattedParamValue(v.t,ampFx,p,"")
        if normalized(x) and ok and text and text~="" then
          c.enabled,c.param,c.value,c.text=true,p,x,text
        end
      end
    end
    list[k]=c
  end
  return list,kind
end

local function writeControl(v,k,value)
  -- A preset change during a drag must never redirect it to another channel.
  local c=readControls(v)[k]
  if not c or not c.enabled then return false end
  local m=v.knobs
  local edit=m.edits[k]
  if edit and edit.name~=c.name then return false end
  if value==nil then value=m.original[c.name] end
  if not normalized(value) then return false end
  cancel()
  if not R.TrackFX_SetParamNormalized(v.t,ampFx,c.param,value) then return false end
  m.edits[k]=c
  return true
end

local function endControl(v,k)
  local m=v and v.knobs
  local edit=m and m.edits[k]
  if not edit then return false end
  m.edits[k]=nil
  if not samePlugin(v,m) or not exactParam(v,edit.param,edit.name) then return false end
  return R.TrackFX_EndParamEdit(v.t,ampFx,edit.param)
end
