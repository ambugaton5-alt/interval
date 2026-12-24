-- Standalone QA in a disposable window. No track ever selects a hardware input.
assert((mode=="probe" or mode=="jam-probe") and not interactive and inputMode==-1)
local function done()
  cut()
  R.OnStopButton()
  if project and R.EnumProjects(-1)==project then
    local _,path=R.EnumProjects(-1)
    if norm(path)==norm(root.."Lab.RPP") then R.Main_SaveProject(0,false) end
  end
  log("done")
  R.Main_OnCommand(40004,0)
end
-- Read only our off-screen desk bitmap. No desktop pixels or audio are captured.
local function deskProof()
  local left,top,right,bottom=R.my_getViewport(0,0,0,0,0,0,1,1,true)
  assert(right>left and bottom>top)
  g.init("Interval | Muted layout check",W,H,0,-8000,-8000)
  g.setimgdim(10,W,H)
  prepareDesk()
  for i=1,3 do assert(loaded[i],"Missing cabinet plate") end
  for _,i in ipairs({1,2,3,4}) do
    selectRig(i)
    g.dest=10
    render()
    local f=assert(io.open(root.."desk-"..i..".rgb","wb"))
    local row={}
    local function byte(a) return math.floor(clamp(a,0,1)*255+.5) end
    for y=0,H-1 do
      for x=0,W-1 do
        g.x=x g.y=y
        local r,g,b=g.getpixel()
        row[x+1]=string.char(byte(r),byte(g),byte(b))
      end
      f:write(table.concat(row))
    end
    f:close()
  end
  selectRig(1)
  -- Exercise a real pointer drag, keeping changes inside the disposable project.
  local v=current()
  local before=readControls(v)[1].value
  mx=24+864*(.5-2.5*.0952818) my=144+343*.6501736
  down=true clicked=true render()
  assert(drag and drag.k==1)
  clicked=false my=my-16 render()
  down=false render()
  assert(readControls(v)[1].value>before and not drag)
  assert(writeControl(v,1,nil))
  endControl(v,1)
  -- Click through the actual desk hit targets. The diagnostic has no physical input.
  local function press(x,y)
    mx=x my=y clicked=true action=nil render()
    assert(action,"Missing hit target") action() clicked=false action=nil
  end
  press(79,104)
  assert(route=="Check input" and get(current().t,"D_VOL")==0)
  press(389,104)
  assert(route=="My guitar")
  press(1015,271)
  assert(current()==rigs[3] and route=="My guitar")
  press(1090,36)
  assert(quiet and get(master,"D_VOL")==0)
  press(1090,36)
  press(1080,101)
  assert(not armed() and get(current().t,"I_RECINPUT")==-1)
  if arrangement.hasRef then press(250,103) else press(524,103) end
  assert(route==(arrangement.hasRef and "Reference" or "Band only"))
  if jamMode then
    local s=arrangement
    local first=math.min(#s.chart,3)
    R.SetEditCurPos(s.f[first]/rate,false,false)
    press(922,588)
    local a,b=R.GetSet_LoopTimeRange(false,true,0,0,false)
    assert(looping and math.abs(a-s.f[first]/rate)<1/rate)
    assert(math.abs(b-s.f[math.min(first+4,#s.f)]/rate)<1/rate)
    press(1081,588)
    assert(not looping and R.GetSetRepeat(-1)==1)
  end
  selectRig(1)
  g.dest=-1
  assert(frame())
  g.quit()
  log("desk",W,H)
end
local function checkJam()
  local s=arrangement
  local n,d,qpm=R.TimeMap_GetTimeSigAtTime(project,0)
  assert(n==s.n and d==s.d and math.abs(qpm-s.qpm)<.001,"Check tempo map")
  local a,b=R.GetSet_LoopTimeRange(false,true,0,0,false)
  assert(not looping and R.GetSetRepeat(-1)==1 and math.abs(a-s.f[1]/rate)<1/rate)
  assert(math.abs(b-s.f[#s.f]/rate)<1/rate)
  for i=1,#s.chart do
    assert(barAt(s.f[i]/rate)==i and barAt((s.f[i+1]-1)/rate)==i)
  end
  assert(R.CountTrackMediaItems(band)==1 and R.CountTrackMediaItems(ref)==(s.hasRef and 1 or 0))
  assert(get(ref,"B_MUTE")==1 and route=="Band only" and not armed())
  assert(R.GetPlayState()==0 and get(master,"D_VOL")==0 and bandDb==0 and safety())
  for i,v in ipairs(rigs) do
    assert(get(v.t,"I_RECINPUT")==-1 and get(v.t,"I_RECARM")==0 and v.trim==0)
    assert(math.abs(v.base-(s.target-calibrated[i]))<1e-6)
  end
  log("song",#s.chart,s.meta.meter,qpm,s.meta.beats,b,s.target,s.hasRef,s.meta.alongside,s.meta.derived)
end
local function reloadProof()
  checkJam()
  local old=arrangement
  -- A valid file with an inconsistent end marker must leave both old items intact.
  local bad=score(old.meta,old.chart,old.files,old.target)
  bad.f={table.unpack(old.f)}
  bad.f[#bad.f]=math.ceil(old.duration*rate)+rate
  assert(not pcall(installSong,bad) and arrangement==old)
  checkJam()
  listen("My guitar",1)
  local v=current()
  v.trim=-2
  bandDb=-3
  startMatch()
  assert(measuring==v and math.abs(R.TrackFX_GetParam(v.t,matchFx,4)-matchLength())<1)
  assert(pollTune() and arrangement~=old and not measuring,"Expected a second Jam arrangement")
  assert(not arrangement.hasRef and pollTune()==nil)
  listen("Reference")
  checkJam()
  log("reload passed")
  log("PASS")
  done()
end
local function check()
  projectSetup()
  -- Preserve the unarmed startup state. Lab.RPP will subsequently change.
  local original=assert(io.open(root.."Lab.RPP","rb"))
  local startup=assert(io.open(root.."Startup.RPP","wb"))
  startup:write(original:read("*a"))
  original:close() startup:close()
  setupControls()
  assert(validDevice(),"MiniFuse unavailable")
  assert(#rigs==4 and get(master,"D_VOL")==0)
  if jamMode then checkJam() else
    local a,b=R.GetSet_LoopTimeRange(false,true,0,0,false)
    assert(math.abs(a-12)<1e-6 and math.abs(b-21.6)<1e-6 and R.GetSetRepeat(-1)==1)
    assert(get(ref,"B_MUTE")==0 and get(band,"B_MUTE")==0)
  end
  for i=1,4 do
    local v=rigs[i]
    local controls,kind=readControls(v)
    log("amp",i,kind)
    for k,c in ipairs(controls) do
      log("dial",i,k,c.name,c.text,c.enabled)
      assert(c.enabled and c.param~=nil)
      local x=c.value>.5 and .37 or .61
      assert(writeControl(v,k,x))
      endControl(v,k)
      assert(math.abs(R.TrackFX_GetParamNormalized(v.t,ampFx,c.param)-x)<.005)
      assert(writeControl(v,k,nil))
      endControl(v,k)
      assert(math.abs(R.TrackFX_GetParamNormalized(v.t,ampFx,c.param)-c.value)<.005)
    end
    listen("Check input",i)
    assert(get(v.t,"D_VOL")==0 and get(v.t,"I_RECINPUT")==-1 and get(v.t,"I_RECARM")==1)
    listen("My guitar",i)
    local t=current().t
    log("route",i,route,get(t,"I_RECMODE"),get(t,"I_RECINPUT"),get(t,"I_RECMON"),get(t,"I_RECARM"),get(t,"D_VOL"))
    assert(route=="My guitar" and get(t,"I_RECINPUT")==-1 and get(ref,"B_MUTE")==1)
    for j,v in pairs(rigs) do assert(get(v.t,"I_RECARM")== (i==j and 1 or 0)) end
  end
  toggleMute()
  assert(quiet and get(master,"D_VOL")==0)
  toggleMute()
  assert(not quiet and get(master,"D_VOL")==0)
  listen("Band only")
  assert(get(ref,"B_MUTE")==1)
  listen("Reference",1)
  deskProof()
  assert(get(master,"D_VOL")==0)
  if jamMode then listen("Band only") return reloadProof() end
  range(false)
  assert(R.GetSetRepeat(-1)==0)
  range(true)
  listen("Reference")
  for i,v in ipairs(rigs) do
    assert(get(v.t,"I_RECARM")==0)
    media(v.t,root.."fixture.wav",2.4)
  end
  R.UpdateArrange()
  -- Run all four lab returns at once, muted at the master. No disk renders.
  local referenceMeter=fx(ref,"JS: Interval Match")
  R.TrackList_AdjustWindows(false)
  local started=R.time_precise()
  local playing,measuringNow,matching=false,false,false
  local failureCase=nil
  local pulse={}
  local function failChecks(test,v)
    if test=="silence" then
      poll()
      if measuring then return end
      assert(note:find("Too little") and v.trim==0.5,"Silence should retain the old trim")
      log("silence refused")
      -- Intentional test overload upstream of Input. No physical input or master output.
      local take=R.GetActiveTake(R.GetTrackMediaItem(v.t,0))
      R.SetMediaItemTakeInfo_Value(take,"D_VOL",8)
      R.UpdateArrange()
      resetInput(v)
      failureCase="clip"
      transport()
    elseif test=="clip" and reading(v,1)>.5 then
      assert(get(master,"D_VOL")==0 and get(v.t,"I_RECINPUT")==-1)
      startMatch()
      assert(not measuring and v.trim==0.5 and note:find("clipped"))
      log("clip refused")
      R.OnStopButton()
      listen("Check input")
      assert(get(v.t,"D_VOL")==0)
      local realDevice=validDevice
      validDevice=function() return false end
      assert(safety() and quiet and not armed() and get(v.t,"I_RECINPUT")==-1)
      validDevice=realDevice
      assert(safety() and quiet and not armed())
      toggleMute()
      assert(not armed())
      listen("My guitar")
      v.lastSignalTime=R.time_precise()-3
      v.lastTick=reading(v,4)
      assert(safety() and not armed())
      log("disconnect, explicit rearm and stall passed")
      listen("My guitar",2)
      R.TrackFX_SetEnabled(master,guard,false)
      assert(safety() and quiet and not armed() and get(master,"D_VOL")==0)
      for _,rig in pairs(rigs) do assert(get(rig.t,"I_RECARM")==0 and get(rig.t,"I_RECINPUT")==-1) end
      log("PASS")
      return true
    end
  end
  local function tick()
    local time=R.time_precise()-started
    assert(time<46,"No meter result")
    if failureCase then
      if failChecks(failureCase,current()) then return done() end
    elseif not playing and time>1 then
      playing=true
      for _,v in ipairs(rigs) do muted(v.t,false) end
      transport()
    elseif playing and not measuringNow and time>2 and R.GetPlayState()&1==1 then
      for i,v in ipairs(rigs) do pulse[i]=reading(v,4) end
      for _,v in ipairs(rigs) do R.TrackFX_SetParam(v.t,matchFx,0,1) end
      R.TrackFX_SetParam(ref,referenceMeter,0,1)
      measuringNow=true
    elseif matching then
      poll()
      if not measuring then
        local v=current()
        log("one pass",note,v.trim)
        assert(note:find("Matched at",1,true) and math.abs(v.trim)<0.5)
        assert(math.abs(get(v.t,"D_VOL")-db(v.base+v.trim))<1e-6)
        R.TrackFX_SetEnabled(v.t,ampFx,false)
        assert(safety() and route=="Band only" and get(v.t,"I_RECARM")==0)
        R.TrackFX_SetEnabled(v.t,ampFx,true)
        R.OnStopButton()
        listen("My guitar",2)
        local test=current()
        test.trim=.5
        applyLevel(test)
        startMatch()
        assert(measuring==test)
        failureCase="silence"
      end
    elseif measuringNow and R.TrackFX_GetParam(ref,referenceMeter,0)>=3 and time>12.5 then
      local refLU=R.TrackFX_GetParam(ref,referenceMeter,1)
      log("reference",refLU)
      local passed=math.abs(refLU-target)<0.35
      for i,v in ipairs(rigs) do
        local state=R.TrackFX_GetParam(v.t,matchFx,0)
        local lu=R.TrackFX_GetParam(v.t,matchFx,1)
        local pk=R.TrackFX_GetParam(v.t,matchFx,2)
        log("measured",names[i],state,lu,lu+v.base,pk+v.base)
        log("dry meter",i,reading(v,0),reading(v,1),reading(v,3))
        assert(reading(v,0)>-80 and reading(v,1)<.5 and reading(v,3)>300 and reading(v,4)~=pulse[i])
        if state~=3 or math.abs(lu+v.base-target)>1 or pk+v.base> -1 then passed=false end
      end
      assert(passed,"Check matched levels")
      listen("My guitar",1)
      local v=current()
      v.trim=-4
      applyLevel(v)
      startMatch()
      assert(measuring==v)
      matching=true
    end
    R.defer(function() local ok,err=xpcall(tick,debug.traceback) if not ok then log("ERROR",err) done() end end)
  end
  R.defer(tick)
end
local ok,err=xpcall(check,debug.traceback)
if not ok then log("ERROR",err) done() end
