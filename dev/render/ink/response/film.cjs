'use strict';
// Encode the native High frames from fretboard_response.cjs. The cut
// changes only the lens framing. Both shots share the same sample clock.
const {execFileSync}=require('node:child_process');
const {existsSync}=require('node:fs');
const path=require('node:path');
const {duration}=require('./passage.json');
const [frames,audio,dest,comparison]=process.argv.slice(2);
const previous=/\.mp4$/i.test(audio);
if(!dest||!existsSync(path.join(frames,(duration*60-1)+'.png'))||!existsSync(audio)||comparison&&!previous)
  throw Error('Usage: node film.cjs <frames> <passage.wav|previous.mp4> <new.mp4> [phone-comparison.mp4]');
const cut=105;
const filter=[
  '[0:v]split=2[a][b]',
  '[a]trim=end_frame='+cut+',crop=820:328:214:356,scale=1710:684:flags=lanczos,setsar=1[detail]',
  '[b]trim=start_frame='+cut+',setpts=PTS-STARTPTS,crop=1710:684:0:0,setsar=1[neck]',
  '[detail][neck]concat=n=2:v=1:a=0[film]'
].join(';');
function encode(inputs,graph,track,output,copy){
  execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-n',...inputs,'-filter_complex',graph,
    '-map','[film]','-map',track,'-c:v','libx264','-crf','14','-r','60','-fps_mode','cfr','-pix_fmt','yuv420p',
    ...(copy?['-c:a','copy']:['-c:a','aac','-b:a','256k']),'-movflags','+faststart','-t',String(duration),output],
    {windowsHide:true,stdio:'inherit'});
}
encode(['-framerate','60','-i',path.join(frames,'%d.png'),'-i',audio],filter,'1:a:0',dest,previous);
if(comparison){
  // Keep the original scale, cut and audio. The phone crop includes
  // every played fret. Labels sit outside both photographs.
  const font=process.platform==='win32' ? "fontfile='C\\:/Windows/Fonts/georgia.ttf'" : 'font=serif';
  const row=(i,title)=>`[${i}:v]crop=1240:684:0:0,pad=1240:796:0:112:color=0xf4f1ea,`+
    `drawtext=${font}:text='${title}':fontcolor=0x29241f:fontsize=52:x=40:y=(112-text_h)/2[v${i}]`;
  encode(['-i',audio,'-i',dest],[row(0,'Original'),row(1,'Shorter stroke'),
    '[v0][v1]vstack=inputs=2:shortest=1[film]'].join(';'),'0:a:0',comparison,true);
}
