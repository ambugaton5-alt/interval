-- Keep chart text as data. Only fixed local WAV names reach REAPER.
local function readTune(folder)
  local rows={}
  for line in io.lines(folder.."tune.txt") do rows[#rows+1]=line end
  local count=tonumber(rows[11])
  assert(rows[1]=="1" and count and count>0 and count<=1024 and #rows==12+2*count,"Invalid song")
  local meta={title=rows[2],key=rows[3],meter=rows[4],tempo=tonumber(rows[5]),beats=tonumber(rows[6]),
    alongside=rows[8]=="1",derived=rows[9]=="1",reference="Guitar",refOffset=0,full=true,
    first=1,last=count,frames={}}
  local clips={folder.."Band.wav"}
  if rows[7]=="1" then clips[2]=folder.."Guitar.wav" end
  local chords={}
  for i=1,count+1 do meta.frames[i]=tonumber(rows[11+i]) end
  for i=1,count do chords[i]=rows[12+count+i] end
  return meta,chords,clips,tonumber(rows[10])
end
local tune
if mode=="jam" or mode=="jam-probe" then tune,chart,files,target=readTune(root) end
