-- Config and source paths are supplied by launch.mjs. Only run in its empty project.
local R = reaper
local jamMode=mode=="jam" or mode=="jam-probe"
local interactive=mode=="play" or mode=="jam"
local rate=48000
local arrangement
local function log(...)
  local f=assert(io.open(root.."status.txt","a"))
  local row={...}
  for i,v in ipairs(row) do row[i]=tostring(v) end
  f:write(table.concat(row,"\t"),"\n")
  f:close()
end
local function norm(s) return s:gsub("\\","/"):lower():gsub("/$","") end
assert(norm(R.GetResourcePath())==norm(root) and R.CountTracks(0)==0 and R.GetPlayState()==0,
       "Open through Play.cmd in a separate profile.")
local function dev(k) local ok,v=R.GetAudioDeviceInfo(k) return ok and v or "" end
local function ident()
  return dev("MODE"),dev("IDENT_IN"),dev("IDENT_OUT"),dev("SRATE"),dev("BSIZE"),R.GetInputChannelName(0) or "",R.GetOutputChannelName(0) or "",R.GetOutputChannelName(1) or ""
end
local set,get=R.SetMediaTrackInfo_Value,R.GetMediaTrackInfo_Value
local function track(name)
  local i=R.CountTracks(0)
  R.InsertTrackAtIndex(i,false)
  local t=R.GetTrack(0,i)
  set(t,"I_RECARM",0)
  set(t,"I_RECMON",0)
  set(t,"I_RECMODE",2)
  set(t,"I_RECINPUT",-1)
  R.GetSetMediaTrackInfo_String(t,"P_NAME",name,true)
  return t
end
local function media(t,file,at,staged)
  local item=assert(R.AddMediaItemToTrack(t))
  if staged then
    staged[#staged+1]={track=t,item=item}
    assert(R.SetMediaItemInfo_Value(item,"B_MUTE",1))
  end
  local take=assert(R.AddTakeToMediaItem(item))
  local src=assert(R.PCM_Source_CreateFromFile(file),"Missing backing audio")
  if not R.SetMediaItemTake_Source(take,src) then
    R.PCM_Source_Destroy(src)
    error("Cannot attach backing audio")
  end
  -- Keep the printed samples fixed in seconds across tempo and metre changes.
  R.SetMediaItemInfo_Value(item,"C_BEATATTACHMODE",0)
  R.SetMediaItemInfo_Value(item,"D_POSITION",at)
  local duration=R.GetMediaSourceLength(src)
  assert(duration>0 and R.GetMediaSourceSampleRate(src)==rate,"Check the 48 kHz print")
  R.SetMediaItemInfo_Value(item,"D_LENGTH",duration)
  R.SetMediaItemInfo_Value(item,"B_LOOPSRC",0)
  R.UpdateItemInProject(item)
  return at+duration
end
local function fx(t,name)
  local id=R.TrackFX_AddByName(t,name,false,-1)
  local ok,label=R.TrackFX_GetFXName(t,id,"")
  log("fx",name,id,label or "")
  assert(id>=0 and ok and R.TrackFX_GetEnabled(t,id) and not R.TrackFX_GetOffline(t,id),"Can't load "..name)
  return id
end
local function plugin(i) return "VST3: Archetype "..names[i].." (Neural DSP)" end
local master=R.GetMasterTrack(0)
local function validDevice()
  local md,di,do_,sr,_,ch,l,r=ident()
  return R.Audio_IsRunning()==1 and md=="ASIO" and di:lower():find("minifuse",1,true) and do_:lower():find("minifuse",1,true)
    and tonumber(sr)==48000 and ch:upper():match("INST 1$") and l~="" and r~="" and l~=r
end
local function prepare()
  log("version",R.GetAppVersion())
  log("device",ident())
  log("reported latency",R.GetInputOutputLatency())
  R.GetSetProjectInfo(0,"PROJECT_SRATE",48000,true)
  R.GetSetProjectInfo(0,"PROJECT_SRATE_USE",1,true)
  set(master,"D_VOL",0)
  for _,k in ipairs({"RECORD_PATH","RENDER_FILE"}) do assert(R.GetSetProjectInfo_String(0,k,root,true)) end
end
local function saveAs(base)
  local path=root..base..".RPP"
  R.Main_SaveProjectEx(0,path,8)
  local _,fn=R.EnumProjects(-1)
  log("path",fn,R.GetProjectPathEx(0))
  assert(norm(fn)==norm(path) and norm(R.GetProjectPathEx(0))==norm(root),"Check session folder")
end

local function db(x) return 10^(x/20) end
local function clamp(x,lo,hi) return math.min(hi,math.max(lo,x)) end
local band,ref,guard,guardId,project
local inputMode = interactive and 0 or -1
local inputFx,ampFx,matchFx=0,1,2
local rigs={}
local selected,route,looping,quiet,bandDb=1,"Reference",true,false,0
local measuring=nil
local note="Check input to see the pickup level without monitoring."
-- Timing comes directly from the rendered score, including any count-in.
-- The extra boundary is the end of the last bar, before any release tail.
local function score(meta,chords,clips,level)
  assert(type(chords)=="table" and #chords>0 and clips[1],"Empty arrangement")
  if not jamMode then
    meta={title="Copper Line",key="E minor",meter="4/4",beats=4,tempo=100,
      reference="Edge",refOffset=115200,first=5,last=8,frames={}}
    for i=1,#chords+1 do meta.frames[i]=i*115200 end
  end
  local n,d=meta.meter:match("^(%d+)/(%d+)$")
  n,d=tonumber(n),tonumber(d)
  assert(n and n>0 and (d==4 or d==8) and meta.tempo>0,"Invalid metre or tempo")
  assert(meta.beats>0 and meta.beats%1==0 and meta.beats<=32,"Invalid beat count")
  assert(type(meta.title)=="string" and type(meta.key)=="string" and type(level)=="number"
    and level>=-60 and level<=0,"Check the song and reference level")
  local f=meta.frames
  assert(#f==#chords+1 and f[1]>=0 and f[1]%1==0,"Missing bar boundaries")
  for i=1,#chords do
    assert(type(chords[i])=="string" and f[i+1]>f[i] and f[i+1]%1==0,"Invalid bar")
  end
  assert(meta.first>=1 and meta.last<=#chords and meta.first<=meta.last
    and f[meta.first] and f[meta.last+1],"Invalid loop range")
  local offset=meta.refOffset or 0
  assert(offset>=0 and offset%1==0 and offset<=f[1],"Invalid reference offset")
  local qpm=meta.tempo*((meta.meter=="6/8" or meta.meter=="12/8") and 1.5 or 1)
  return {meta=meta,chart=chords,files=clips,target=level,f=f,n=n,d=d,qpm=qpm,
    offset=offset/rate,hasRef=not not clips[2],items={}}
end
local function position()
  return R.GetPlayState()&1==1 and R.GetPlayPosition() or R.GetCursorPosition()
end
local function barAt(seconds)
  local f=arrangement.f
  local frame=math.floor(seconds*rate+.5)
  if frame<f[1] then return 0,clamp(frame/f[1],0,1) end
  if frame>=f[#f] then return #f,1 end
  local a,b=1,#f
  while b-a>1 do
    local i=(a+b)//2
    if f[i]<=frame then a=i else b=i end
  end
  return a,(frame-f[a])/(f[b]-f[a])
end
local function muted(t,b) set(t,"B_MUTE",b and 1 or 0) end
local function disarm(t)
  if t and R.ValidatePtr(t,"MediaTrack*") then
    muted(t,true)
    set(t,"I_RECMON",0)
    set(t,"I_RECARM",0)
    set(t,"I_RECINPUT",-1)
    set(t,"I_RECMODE",2)
  end
end
local function cut()
  if R.ValidatePtr(master,"MediaTrack*") then set(master,"D_VOL",0) end
  for _,v in pairs(rigs) do disarm(v.t) end
end
local function current() return rigs[selected] end
local function available(v)
  if not v or not R.ValidatePtr2(project,v.t,"MediaTrack*") or get(v.t,"I_FXEN")~=1 then return false end
  if R.TrackFX_GetCount(v.t)~=3 then return false end
  for i=0,2 do
    if not R.TrackFX_GetEnabled(v.t,i) or R.TrackFX_GetOffline(v.t,i) or R.TrackFX_GetFXGUID(v.t,i)~=v.ids[i+1] then return false end
  end
  return true
end
local function wetPath(v)
  if not available(v) or not v.knobs then return false end
  local m=v.knobs
  if not m.index.Wet or not m.index.Delta or #m.bypass==0 then return false end
  for _,p in ipairs(m.bypass) do
    if R.TrackFX_GetParamNormalized(v.t,ampFx,p)~=0 then return false end
  end
  return R.TrackFX_GetParamNormalized(v.t,ampFx,m.index.Wet)>.999
    and R.TrackFX_GetParamNormalized(v.t,ampFx,m.index.Delta)==0
end
local function applyLevel(v)
  set(v.t,"D_VOL",route=="Check input" and v==current() and 0 or db(v.base+v.trim))
end
local function cancel()
  if measuring and available(measuring) then R.TrackFX_SetParam(measuring.t,matchFx,0,0) end
  measuring=nil
end
local function guardReady()
  return R.TrackFX_GetCount(master)==1 and R.TrackFX_GetFXGUID(master,guard)==guardId
    and R.TrackFX_GetEnabled(master,guard) and not R.TrackFX_GetOffline(master,guard)
    and get(master,"I_FXEN")==1
end
local function reading(v,i)
  return (R.TrackFX_GetParam(v.t,inputFx,i))
end
local function resetInput(v)
  R.TrackFX_SetParam(v.t,inputFx,2,1)
  v.lastTick=reading(v,4)
  v.lastSignalTime=R.time_precise()
end
local function armed()
  return route=="My guitar" or route=="Check input"
end
local function listen(choice,index)
  if choice=="Reference" and not arrangement.hasRef then choice="Band only" end
  if choice=="My guitar" and route=="Check input" and available(current()) and reading(current(),1)>.5 then
    note="Clear the peak and recheck your level first." return
  end
  cancel()
  for _,v in pairs(rigs) do disarm(v.t) end
  muted(ref,true)
  route="Band only"
  if index then selected=index end
  local v=current()
  if choice=="My guitar" or choice=="Check input" then
    if not guardReady() then note="Output guard unavailable. Input off." return end
    if not validDevice() then note="Check MiniFuse ASIO, 48 kHz and Inst 1. Input off." return end
    if not wetPath(v) then note="Check plugin bypass, Wet and Match. Input off." return end
    -- Keep the input meter running silently before the first monitored note.
    set(v.t,"D_VOL",0)
    resetInput(v)
    local input=inputMode
    set(v.t,"I_RECINPUT",input)
    set(v.t,"I_RECMODE",2)
    set(v.t,"I_RECMON",1)
    set(v.t,"I_RECARM",1)
    if get(v.t,"I_RECMODE")~=2 or get(v.t,"I_RECINPUT")~=input or get(v.t,"I_RECMON")~=1 or get(v.t,"I_RECARM")~=1 then
      disarm(v.t) note="Monitoring is unavailable. Check the MiniFuse." return
    end
    muted(v.t,false)
    if choice=="My guitar" then
      applyLevel(v)
      note="Input 1 on. Play a typical phrase, then use Match level."
    else
      note="Guitar return muted. Strum hard, check the meter, then choose My guitar."
    end
  elseif choice=="Reference" then
    muted(ref,false)
    note="Reference at mix level. Choose My guitar to replace it."
  else
    note=arrangement.meta.alongside and "Full band. Guitar input off." or "Band only. Guitar input off."
  end
  route=choice
end
local function toggleMute()
  if quiet and (not validDevice() or not guardReady()) then
    note="Check the MiniFuse and Monitor Guard before unmuting." return
  end
  quiet=not quiet
  if quiet then cancel() end
  set(master,"D_VOL",(quiet or not interactive) and 0 or db(-6))
  note=quiet and "Output muted. Disconnect releases input 1." or "Output on. Keep Direct Monitor off."
end
local function range(loop,first)
  R.OnStopButton()
  cancel()
  local s=arrangement
  looping=loop
  if loop and jamMode then
    s.first=clamp(first or 1,1,#s.chart)
    s.last=math.min(#s.chart,s.first+3)
  elseif loop then
    s.first,s.last=s.meta.first,s.meta.last
  else
    s.first,s.last=1,#s.chart
  end
  local repeatBars=loop or jamMode
  local a=repeatBars and s.f[s.first]/rate or 0
  local b=repeatBars and s.f[s.last+1]/rate or s.duration
  s.start=a
  R.GetSet_LoopTimeRange(true,false,a,b,false)
  R.GetSet_LoopTimeRange(true,true,a,b,false)
  R.GetSetRepeat(repeatBars and 1 or 0)
  R.SetEditCurPos(a,true,false)
end
local function transport()
  if R.GetPlayState()&1==1 then R.OnStopButton() cancel()
  else R.SetEditCurPos(arrangement.start,true,false) R.OnPlayButton() end
end
local function matchLength()
  local s=arrangement
  local frames=s.f[math.min(s.last+1,s.first+4)]-s.f[s.first]
  -- Short repeating clips need enough complete 400 ms loudness windows.
  return math.min(60*rate,frames*math.ceil(1.6*rate/frames))
end
local function startMatch()
  if route~="My guitar" or quiet then note="Turn on My guitar and unmute first." return end
  if measuring then cancel() note="Match cancelled. Your level is unchanged." return end
  local v=current()
  if not available(v) then return end
  if reading(v,1)>0.5 then note="Input clipped. Lower MiniFuse gain and clear the peak." return end
  resetInput(v)
  local frames=matchLength()
  if not R.TrackFX_SetParam(v.t,matchFx,4,frames) then note="Check the Match meter." return end
  measuring=v
  v.start=R.time_precise()
  v.seconds=frames/rate
  R.TrackFX_SetParam(v.t,matchFx,0,1)
  note=string.format("Keep playing for %.1f seconds. Only the meter is running.",v.seconds)
end
local function poll()
  local v=measuring
  if not v then return end
  if not available(v) then cancel() return end
  if reading(v,1)>0.5 then
    cancel() note="Input clipped. Lower MiniFuse gain, clear the peak and retry." return
  end
  local function raw(i) return (R.TrackFX_GetParam(v.t,matchFx,i)) end
  local state=raw(0)
  if state<3 and R.time_precise()-v.start<v.seconds+3.5 then return raw(3) end
  local lu,pk=raw(1),raw(2)
  cancel()
  if state~=3 or not (lu>=-60 and lu<=24 and pk>=-50 and pk<=24) or reading(v,3)<300 then
    note="Too little playing. Check input 1 and strum for the whole pass." return
  end
  local delta=arrangement.target-lu-v.base
  local adjusted=clamp(delta,-6,6)
  if pk+v.base+adjusted> -2 then note="High peaks. Lower the amp output and try again." return end
  v.trim=adjusted
  v.matched=math.abs(delta-adjusted)<=0.5
  applyLevel(v)
  if math.abs(delta-adjusted)>0.5 then
    note=delta>6 and "Trim at +6 dB. Raise plugin output and retry." or "Trim at -6 dB. Lower plugin output and retry."
  else note=string.format("Matched at %.1f LUFS. Level held until you change it.",lu+v.base+v.trim) end
  return nil
end
local function safety()
  if R.EnumProjects(-1)~=project or not R.ValidatePtr2(project,band,"MediaTrack*") or not R.ValidatePtr2(project,ref,"MediaTrack*") then
    cut() return false
  end
  local v=current()
  if not guardReady() or not validDevice() then
    if not quiet or armed() or get(master,"D_VOL")~=0 then
      cancel() cut() muted(ref,true) quiet=true route="Band only"
    end
    note=not guardReady() and "Guard unavailable. Restore the original effects." or
      "MiniFuse unavailable. Reconnect at 48 kHz, then unmute."
    return true
  end
  if quiet and get(master,"D_VOL")~=0 then set(master,"D_VOL",0) end
  if armed() and wetPath(v) then
    local tick,now=reading(v,4),R.time_precise()
    if tick~=v.lastTick then
      v.lastTick=tick v.lastSignalTime=now
    elseif now-v.lastSignalTime>1.75 then
      listen("Band only")
      note="Input stalled. Check the MiniFuse and reconnect."
    end
  end
  if armed() and (not wetPath(v) or get(v.t,"I_RECARM")~=1 or get(v.t,"I_RECMODE")~=2
      or get(v.t,"I_RECINPUT")~=inputMode or get(v.t,"I_RECMON")~=1
      or (route=="Check input" and get(v.t,"D_VOL")~=0)) then
    listen("Band only") note="Input or effects changed. Guitar off."
  end
  for _,rig in pairs(rigs) do
    if (rig~=current() or not armed()) and R.ValidatePtr2(project,rig.t,"MediaTrack*") and
      (get(rig.t,"I_RECARM")~=0 or get(rig.t,"I_RECMON")~=0 or get(rig.t,"I_RECINPUT")~=-1) then
      disarm(rig.t)
    end
  end
  return true
end
local function removeItems(s)
  for _,clip in ipairs(s.items) do R.DeleteTrackMediaItem(clip.track,clip.item) end
end
local function installSong(s)
  -- Attach and validate both new prints muted. A bad handoff leaves the
  -- previous items, transport, monitoring choice and levels undisturbed.
  local ok,err=pcall(function()
    local endTime=s.f[#s.f]/rate
    s.duration=media(band,s.files[1],0,s.items)
    assert(s.duration+1/rate>=endTime,"Backing shorter than chart")
    if s.hasRef then
      local endRef=media(ref,s.files[2],s.offset,s.items)
      assert(endRef+1/rate>=endTime,"Reference shorter than chart")
      s.duration=math.max(s.duration,endRef)
    end
  end)
  if not ok then removeItems(s) error(err) end
  local old=arrangement
  if old then
    cancel()
    cut()
    R.OnStopButton()
  end
  if jamMode then
    local index=R.CountTempoTimeSigMarkers(project)>0 and 0 or -1
    if not R.SetTempoTimeSigMarker(project,index,0,-1,-1,s.qpm,s.n,s.d,false) then
      removeItems(s)
      if old then listen("Band only") quiet=true end
      error("Cannot set the Jam tempo")
    end
  else
    R.SetCurrentBPM(project,s.qpm,false)
  end
  if old then
    removeItems(old)
    R.DeleteProjectMarker(project,old.region,true)
    R.DeleteProjectMarker(project,old.marker,false)
  end
  arrangement=s
  local m=s.meta
  R.GetSetMediaTrackInfo_String(band,"P_NAME","Band   /   "..m.title,true)
  R.GetSetMediaTrackInfo_String(ref,"P_NAME",s.hasRef and ("Reference   /   "..(m.reference or "Guitar")) or "No reference",true)
  s.region=R.AddProjectMarker(project,true,s.f[m.first]/rate,s.f[m.last+1]/rate,
    jamMode and m.title or "Backbeat   /   5-8",1)
  s.marker=R.AddProjectMarker(project,false,s.f[1]/rate,0,jamMode and "Bar 1" or "Guitar in",2)
  for _,clip in ipairs(s.items) do R.SetMediaItemInfo_Value(clip.item,"B_MUTE",0) end
  bandDb=0
  set(band,"D_VOL",1)
  set(ref,"D_VOL",1)
  muted(band,false)
  listen(jamMode and "Band only" or "Reference")
  for i,v in pairs(rigs) do
    v.base,v.trim,v.matched=s.target-calibrated[i],0,false
    applyLevel(v)
  end
  range(not m.full)
  R.TrackList_AdjustWindows(false)
  R.UpdateArrange()
  quiet=quiet or not validDevice() or not guardReady()
  set(master,"D_VOL",(quiet or not interactive) and 0 or db(-6))
  if old then note="Song loaded. Input off. Press Play to begin." end
end
local lastRequest
local function pollTune()
  if not jamMode then return end
  local file=io.open(root.."next.txt","rb")
  if not file then return end
  local id=(file:read(67) or ""):match("^([a-zA-Z0-9]+)%s*$")
  file:close()
  if not id or #id>64 or id==lastRequest then return end
  lastRequest=id
  local ok=pcall(function()
    local proj,path=R.EnumProjects(-1)
    assert(proj==project and norm(path)==norm(root..(interactive and "Interval Jam.RPP" or "Lab.RPP")))
    assert(R.ValidatePtr2(project,band,"MediaTrack*") and R.ValidatePtr2(project,ref,"MediaTrack*"))
    local dir=root..id.."/"
    local s=score(readTune(dir))
    for _,clip in ipairs(s.files) do
      local folder,name=clip:gsub("\\","/"):match("^(.*)/([^/]+)$")
      assert(folder and norm(folder)==norm(dir) and name:lower():match("%.wav$"))
    end
    installSong(s)
  end)
  if not ok then note="Could not load that song. The previous chart is still here." end
  if ok then
    log("device",ident())
    if not validDevice() or not guardReady() or not available(current()) then
      log("unavailable",id)
      return true
    end
  end
  log(ok and "loaded" or "failed",id)
  return ok
end
local function projectSetup()
  local s=score(tune,chart,files,target)
  prepare()
  project=R.EnumProjects(-1)
  guard=fx(master,"JS: Interval Monitor Guard")
  guardId=R.TrackFX_GetFXGUID(master,guard)
  band=track("Band")
  ref=track("Reference")
  for i,name in ipairs(names) do
    local t=track(name)
    disarm(t)
    local loaded,msg=pcall(function()
      assert(fx(t,"JS: Interval Input")==inputFx and R.TrackFX_GetNumParams(t,inputFx)>=5)
      assert(fx(t,plugin(i))==ampFx and R.TrackFX_GetNumParams(t,ampFx)>10)
      assert(fx(t,"JS: Interval Match")==matchFx and R.TrackFX_GetNumParams(t,matchFx)>=5)
      rigs[i]={t=t,base=target-calibrated[i],trim=0,ids={}}
      for k=0,2 do rigs[i].ids[k+1]=R.TrackFX_GetFXGUID(t,k) end
      applyLevel(rigs[i])
    end)
    if not loaded then log("unavailable",name,msg) end
  end
  for i=1,#names do if rigs[i] then selected=i break end end
  for i=0,R.CountTracks(0)-1 do
    local t=R.GetTrack(0,i)
    local c=i==0 and {46,103,104} or i==1 and {161,115,57} or {58,79,103}
    R.SetTrackColor(t,R.ColorToNative(table.unpack(c))|0x1000000)
    set(t,"I_HEIGHTOVERRIDE",68)
  end
  installSong(s)
  if not quiet then note="Start with low headphones, Inst on and Direct Monitor off. Choose Check input." end
  if not current() then note="Plugins unavailable. Backing playback is available." end
  saveAs(not interactive and "Lab" or jamMode and "Interval Jam" or "Copper Line")
  local count=0 for _ in pairs(rigs) do count=count+1 end
  log("ready",count,route,get(ref,"B_MUTE"),get(master,"D_VOL"))
end
