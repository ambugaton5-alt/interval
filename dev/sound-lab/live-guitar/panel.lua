-- Interval Studio. REAPER owns both the input and the backing clock.
local g=gfx
local W,H=1184,728
local scale,ox,oy=1,0,0
local mx,my,clicked,down,action,drag,lastTap
local paper,ink,dim,coal,raised,line,accent,red,green=0xf3efe5,0x151515,0xbbb8b0,0x222221,0x30302f,0x464542,0xff754b,0xff9178,0x8bd5b5
local plates={"alder","regent","strata"}
local face={1,3,2,3}
local heads={"Alder","Strata","Regent","Strata"}
local loaded={}
local prevAudio,prevMedia,dropouts=nil,nil,0
local function checkAudio()
  if not R.GetUnderrunTime then return end
  local audio,media=R.GetUnderrunTime()
  if prevAudio and (armed() or R.GetPlayState()&1==1) and
    ((audio~=prevAudio and audio>0) or (media~=prevMedia and media>0)) then
    dropouts=dropouts+1
  end
  prevAudio,prevMedia=audio,media
end
local function setupControls()
  for i,v in pairs(rigs) do mapControls(v,i) end
end
local function prepareDesk()
  for i,name in ipairs(plates) do
    loaded[i]=g.loadimg(i,root..name..".png")>=0
    if not loaded[i] then log("image unavailable",name) end
  end
end
local function color(n,a)
  g.set((n>>16)/255,((n>>8)&255)/255,(n&255)/255,a or 1)
end
local function rect(x,y,w,h,c)
  color(c) g.rect(ox+x*scale,oy+y*scale,w*scale,h*scale,1)
end
local function box(x,y,w,h,r,c)
  local x,y,w,h,r=ox+x*scale,oy+y*scale,w*scale,h*scale,math.floor(r*scale)
  color(c)
  g.rect(x+r,y,w-2*r,h,1)
  g.rect(x,y+r,w,h-2*r,1)
  for _,a in ipairs({x+r,x+w-r-1}) do
    for _,b in ipairs({y+r,y+h-r-1}) do g.circle(a,b,r,1,1) end
  end
end
local function dot(x,y,r,c)
  color(c) g.circle(ox+x*scale,oy+y*scale,r*scale,1,1)
end
local function label(s,x,y,sz,c,bold,w,align)
  s=tostring(s)
  color(c)
  local px=math.max(10,math.floor(sz*scale*1.08+.5))
  local slot=bold and 1 or 3
  g.setfont(slot,bold and "Segoe UI Semibold" or "Segoe UI",px)
  local tw,th=g.measurestr(s)
  if w and tw>w*scale then
    g.setfont(2,bold and "Segoe UI Semibold" or "Segoe UI",math.max(10,math.floor(px*w*scale/tw)))
    tw,th=g.measurestr(s)
    if tw>w*scale then
      local n=utf8.len(s) or 0
      while n>0 and g.measurestr(s.."…")>w*scale do
        s=s:sub(1,utf8.offset(s,-1)-1)
        n=n-1
      end
      s=s.."…"
      tw,th=g.measurestr(s)
    end
  end
  local spare=w and (w*scale-tw) or 0
  g.x=math.floor(ox+x*scale+(align=="left" and 0 or align=="right" and spare or spare/2))
  g.y=math.floor(oy+y*scale-th/2)
  g.drawstr(s)
end
local function hover(x,y,w,h)
  return mx and mx>=x and mx<x+w and my>=y and my<y+h and not drag
end
local function button(s,x,y,w,h,fn,style)
  local over=fn and hover(x,y,w,h)
  local fill=style=="primary" and paper or style=="alert" and red or style=="live" and green
  local on=style=="selected"
  local fg=not fn and 0x84827e or fill and ink or paper
  box(x,y+2,w,h,7,0x0b0b0b)
  box(x,y,w,h,7,on and accent or over and dim or line)
  box(x+1,y+1,w-2,h-(on and 4 or 2),6,fill or (over and 0x3c3c39 or on and 0x151514 or 0x272725))
  label(s,x+6,y+h/2,18,fg,true,w-12)
  if over and clicked then action=fn end
  return over
end
local function clearDrag()
  if drag then endControl(drag.v,drag.k) drag=nil end
end
local function selectRig(i)
  if selected==i or not available(rigs[i]) then return end
  clearDrag()
  if available(current()) then R.TrackFX_Show(current().t,ampFx,2) end
  listen(route,i)
end
local function dial(v,k,c,x,y,r)
  if not c.enabled then
    dot(x,y,3,dim)
    return
  end
  local angle=math.rad(-134+268*c.value)
  local sx,cy=math.sin(angle),math.cos(angle)
  local over=hover(x-r-7,y-r-7,2*r+14,2*r+14)
  local hot=drag and drag.k==k or over
  local stripe=face[selected]==3 and accent or 0x221d17
  for j=0,10 do
    local len=r*(.25+.052*j)
    dot(x+sx*len,y-cy*len,1.65,stripe)
  end
  if hot then
    color(paper) g.circle(ox+x*scale,oy+y*scale,(r+5)*scale,0,1)
    box(x-76,y-86,152,31,6,ink)
    label(c.label.."   "..c.text,x-69,y-71,17,paper,true,138)
  end
  if over and clicked then
    local now=R.time_precise()
    if lastTap and lastTap.k==k and lastTap.v==v and now-lastTap.time<.35 then
      writeControl(v,k,nil) endControl(v,k) lastTap=nil
    else
      drag={v=v,k=k,last=my,value=c.value,param=c.param}
      lastTap={k=k,v=v,time=now}
    end
  end
  if over and g.mouse_wheel~=0 then
    local step=g.mouse_cap&12~=0 and .002 or .01
    writeControl(v,k,clamp(c.value+(g.mouse_wheel>0 and step or -step),0,1))
    endControl(v,k) g.mouse_wheel=0
  end
end
local function amp(v)
  local x,y,w,h=24,144,864,343
  local live=available(v)
  local knobs,kind
  if live then knobs,kind=readControls(v) end
  if loaded[face[selected]] and live then
    local id=face[selected]
    local iw,ih=g.getimgdim(id)
    g.a=1 g.mode=0
    g.blit(id,1,0,0,0,iw,ih,ox+x*scale,oy+y*scale,w*scale,h*scale)
    for k,c in ipairs(knobs) do
      dial(v,k,c,x+w*(.5+(k-3.5)*.0952818),y+h*.6501736,w*(id==1 and .02515 or .02627))
    end
  else
    box(x,y,w,h,10,coal)
    label(live and names[selected] or "Amp unavailable",x,y+144,34,paper,true,w)
    label(live and "Use Edit amp to adjust the plugin." or "Check the installed plugins and launch again.",x,y+198,18,dim,false,w)
  end
  if drag then
    local c=knobs and knobs[drag.k]
    if not down or not c or not c.enabled or c.param~=drag.param or drag.v~=v then clearDrag()
    elseif my~=drag.last then
      local fine=g.mouse_cap&12~=0
      drag.value=clamp(drag.value+(drag.last-my)/(fine and 780 or 165),0,1)
      drag.last=my
      lastTap=nil
      if not writeControl(v,drag.k,drag.value) then clearDrag() end
    end
  end
  -- Read back the plugin, including edits made in its own window.
  if knobs then
    for k,c in ipairs(knobs) do
      local x0=24+(k-1)*144
      label(c.label,x0,507,15,dim,false,140)
      label(c.text,x0,528,18,c.enabled and paper or dim,true,140)
      if k~=6 then rect(x0+144,501,1,32,line) end
    end
  end
  label("NEURAL DSP",911,157,15,dim,true)
  label(kind or "",1015,156,16,dim,false,144,"right")
  for slot,i in ipairs({1,3,2,4}) do
    local y0=180+(slot-1)*73
    local ok=available(rigs[i])
    local on=i==selected and ok
    local over=button("",908,y0,252,62,ok and function() selectRig(i) end,on and "selected")
    dot(928,y0+30,4,on and accent or over and paper or line)
    label(names[i],945,y0+20,20,ok and paper or dim,true)
    label(ok and heads[i] or "Unavailable",945,y0+43,16,on and accent or dim)
  end
  button("Edit amp",908,479,252,49,live and function()
    cancel() R.TrackFX_Show(v.t,ampFx,3)
    note="Match again after changing amp or preset."
  end)
end
local function meter(x,y,w,peak)
  rect(x,y,w,7,line)
  local n=w*clamp((peak+60)/60,0,1)
  if n>0 then rect(x,y,n,7,peak>=-.1 and red or peak>-6 and 0xf1bd64 or green) end
  for _,db in ipairs({-36,-24,-12,-6}) do rect(x+w*(60+db)/60,y,1,7,ink) end
end
local function dbText(level)
  return level<=-100 and "--" or string.format("%.1f dB",level)
end
local function balance(name,x,t,gain,adjust)
  label(name,x,650,17,paper,true)
  label(string.format("%+.1f dB",gain),x+94,650,16,dim,false,79,"right")
  button("-",x+189,635,44,43,function() adjust(-1) end)
  button("+",x+239,635,44,43,function() adjust(1) end)
  local pk=math.max(R.Track_GetPeakInfo(t,0),R.Track_GetPeakInfo(t,1),1e-6)
  meter(x,666,173,20*math.log(pk,10))
end
local function song()
  local playing=R.GetPlayState()&1==1
  local s=arrangement
  local m=s.meta
  local bar,progress=barAt(position())
  local beat=math.min(m.beats-1,math.floor(progress*m.beats))
  local start=looping and s.first or clamp((math.max(0,bar-1)//4)*4+1,1,math.max(1,#s.chart-3))
  rect(24,551,1136,1,line)
  button(playing and "Stop" or "Play",24,566,106,48,transport,"primary")
  label(m.title,147,578,20,paper,true,161,"left")
  label(m.key.."  /  "..m.tempo.." bpm"..(jamMode and "  /  "..m.meter or ""),147,602,15,dim,false,161,"left")
  for j=0,3 do
    local n=start+j
    if n>s.last then break end
    local x=318+j*106
    box(x,566,98,48,6,n==bar and 0x453129 or coal)
    label(n,x+7,577,13,n==bar and accent or dim)
    label(s.chart[n],x+7,595,17,paper,true,84)
    if n==bar then rect(x+5,610,88*progress,2,accent) end
  end
  local ended=bar>#s.chart
  label(bar==0 and "Count in" or ended and "End" or "Bar "..bar,752,577,15,paper,true,99)
  local spacing=math.min(20,90/math.max(1,m.beats-1))
  for j=0,m.beats-1 do
    dot(801+(j-(m.beats-1)/2)*spacing,602,math.min(4,spacing*.36),not ended and j==beat and accent or line)
  end
  local function choose(loop)
    range(loop,bar)
    if jamMode and playing then R.OnPlayButton() end
  end
  local length=math.min(4,#s.chart-clamp(bar,1,#s.chart)+1)
  local loopLabel=looping and ("Loop "..s.first..(s.last>s.first and "–"..s.last or ""))
    or ("Loop "..length..(length==1 and " bar" or " bars"))
  button(jamMode and loopLabel or "Loop 5–8",868,566,140,48,function() choose(true) end,looping and "selected")
  button("Full song",1017,566,143,48,function() choose(false) end,not looping and "selected")
end
local function render()
  local device=validDevice()
  local v=current()
  local ready=device and wetPath(v) and guardReady()
  local live=armed() and ready
  local progress=poll()
  local peak=live and reading(v,0) or -120
  local clip=live and reading(v,1)>.5
  color(ink) g.rect(ox,oy,W*scale,H*scale,1)
  label("Studio",24,34,30,paper,true)
  rect(118,22,1,26,line)
  label("Guitar",138,35,24,dim)
  dot(255,35,4,device and green or red)
  local i,o=R.GetInputOutputLatency()
  local state=device and ("MiniFuse 1    /    48 kHz    /    "..dev("BSIZE").." frames    /    "..string.format("%.1f ms driver",(i+o)/48)) or "MiniFuse unavailable"
  label(state,269,34,17,device and dim or red,false,382,"left")
  if dropouts>0 then
    button("Drops "..dropouts,667,15,97,39,function() dropouts=0 end,"alert")
  end
  label(live and (route=="Check input" and "Input 1   /   Silent" or "Input 1   /   Monitor only") or "Input off",772,34,17,live and green or dim,true,200,"right")
  button(quiet and "Unmute" or "Mute all    M",996,13,164,44,toggleMute,quiet and "alert")
  rect(24,69,1136,1,line)
  for j,s in ipairs({"Check input","Reference","My guitar","Band only"}) do
    local enabled=j==4 or (j==2 and arrangement.hasRef) or (j%2==1 and ready)
    local title=j==4 and arrangement.meta.alongside and "Full band" or s
    button(title,24+(j-1)*148,83,140,46,enabled and function() listen(s) end,
      route==s and (live and "live" or "selected"))
  end
  label("Input 1",639,94,16,dim,true)
  label(clip and "CLIP" or dbText(peak),716,94,16,clip and red or paper,true,133,"right")
  meter(639,115,210,peak)
  button("Clear",868,83,95,46,live and function() cancel() resetInput(v) end)
  button("Disconnect",974,83,186,46,live and function() listen("Band only") end)
  amp(v)
  song()
  if available(v) then
    balance("My guitar",24,v.t,v.trim,function(delta)
      cancel() v.trim=clamp(v.trim+delta,-12,12) v.matched=false applyLevel(v)
      note="Adjusted after the amp. Input gain is unchanged."
    end)
  end
  balance("Band",350,band,bandDb,function(delta)
    bandDb=clamp(bandDb+delta,-24,3) set(band,"D_VOL",db(bandDb))
  end)
  local canMatch=ready and route=="My guitar" and not quiet
  button(measuring and "Cancel match" or "Match level",677,635,166,43,canMatch and startMatch,canMatch and "primary")
  button("Reset levels",855,635,145,43,function()
    cancel() bandDb=0 set(band,"D_VOL",1)
    if available(v) then v.trim=0 v.matched=false applyLevel(v) end
    note="Original level for this plugin and backing."
  end)
  local targetName=arrangement.meta.derived and "Band target" or arrangement.meta.reference or "Reference guitar"
  label(string.format("%.1f LUFS",arrangement.target),1017,646,17,paper,true,143,"right")
  label(targetName,1017,668,15,dim,false,143,"right")
  if progress then rect(678,682,164*progress/100,3,accent) end
  local msg=clip and "Input clipped. Lower the MiniFuse gain and clear the peak." or note
  if live and not clip and route=="Check input" and reading(v,3)>150 then
    msg="Input detected. Check hard strokes for clipping before choosing My guitar."
  end
  if quiet and ready then msg="All output muted. Choose Unmute or Disconnect." end
  if v and available(v) and not wetPath(v) and device then msg="Check plugin bypass and set the REAPER wet mix to 100%." end
  label(msg,24,704,17,clip and red or dim,false,836,"left")
  label("Inst on    /    Direct Monitor off",871,704,16,dim,false,289,"right")
end
local nextCheck,shown,closed=0,false,false
local function frame()
  local key=g.getchar()
  if key<0 or not safety() then return end
  if mode=="jam" and R.time_precise()>=nextCheck then
    nextCheck=R.time_precise()+.25
    if pollTune() then
      clearDrag() lastTap=nil down=g.mouse_cap&1==1 key=0 g.mouse_wheel=0
    end
  end
  checkAudio()
  if key==27 then listen("Band only") clearDrag()
  elseif key==32 then transport()
  elseif key==77 or key==109 then toggleMute() end
  local wasDown=down
  down=g.mouse_cap&1==1
  clicked=down and not wasDown
  action=nil
  scale=math.min(g.w/W,g.h/H)
  if scale<=0.1 then clearDrag() return true end
  ox,oy=(g.w-W*scale)/2,(g.h-H*scale)/2
  mx,my=(g.mouse_x-ox)/scale,(g.mouse_y-oy)/scale
  render()
  if action then action() end
  g.mouse_wheel=0
  g.update()
  if interactive and not shown then shown=true log("desk",W,H) end
  return true
end
local function exit()
  if closed then return end
  closed=true
  cut()
  if project and R.EnumProjects(-1)==project then R.OnStopButton() end
  g.quit()
  log("closed")
end
local function run()
  local ok,more=xpcall(frame,debug.traceback)
  if not ok then
    exit() log("ERROR",more) R.ShowMessageBox(more,"Interval",0)
  elseif more then R.defer(run) end
end
local function open()
  R.atexit(exit)
  projectSetup()
  setupControls()
  local left,top,right,bottom=R.my_getViewport(0,0,0,0,0,0,1,1,true)
  local fit=math.min(1,(right-left-54)/W,(bottom-top-84)/H)
  g.init("Interval    /    Studio    /    Guitar",math.floor(W*fit),math.floor(H*fit),0,left+24,top+24)
  g.clear=0x151515
  prepareDesk()
  R.defer(run)
end
if interactive then
  local ok,err=xpcall(open,debug.traceback)
  if not ok then cut() log("ERROR",err) R.ShowMessageBox(err,"Interval",0) end
end
