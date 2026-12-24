// Diagnostic only, on a settled High neck. Time submitted WebGL work with
// asynchronous queries. No canvas readback, finish or per-draw polling.
'use strict';
function measureGPU(){
  const t=porcelain,board=pc.board;
  const gl=board.under.nextElementSibling.getContext('webgl2');
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if(!timer)throw Error('WebGL2 GPU timing unavailable');
  const target=timer.TIME_ELAPSED_EXT,records=[],programs=new Map();
  const frame=t.frame,use=gl.useProgram,mip=gl.generateMipmap;
  let row,stage;
  function start(name){
    if(!row||stage===name)return;
    if(stage)gl.endQuery(target);
    stage=name;
    if(!name)return;
    const query=gl.createQuery();
    row.queries.push([name,query]);
    gl.beginQuery(target,query);
  }
  gl.useProgram=function(program){
    if(row&&program){
      if(!programs.has(program)){
        const has=name=>gl.getUniformLocation(program,name)!==null;
        // Include the unpack draws with the light paths that produced them.
        programs.set(program,has('negative')?'film':has('paperShare')?'expose':
          has('tileOrigin')?'light':'other');
      }
      start(programs.get(program));
    }
    return use.call(this,program);
  };
  gl.generateMipmap=function(...args){
    if(stage==='expose')start('pyramid');
    return mip.apply(this,args);
  };
  gl.getParameter(timer.GPU_DISJOINT_EXT);
  t.frame=function(s,...args){
    if(s!==board||!pc.data.click||pc.finished)return frame.call(this,s,...args);
    row={at:Math.round(performance.now()-pc.data.click),queries:[]};
    const before=t.spp;
    start('setup');
    try{
      const value=frame.call(this,s,...args);
      row.lamps=t.lamps.length;
      row.reset=t.spp<before;
      records.push(row);
      return value;
    }finally{start(null);row=null}
  };
  pc.readGPU=async()=>{
    t.frame=frame;gl.useProgram=use;gl.generateMipmap=mip;
    const last=records.at(-1)?.queries.at(-1)?.[1];
    if(!last)throw Error('No GPU draws');
    const until=performance.now()+5000;
    while(!gl.getQueryParameter(last,gl.QUERY_RESULT_AVAILABLE)){
      if(gl.isContextLost()||performance.now()>until)throw Error('GPU timer unavailable');
      await new Promise(requestAnimationFrame);
    }
    if(gl.getParameter(timer.GPU_DISJOINT_EXT))throw Error('Disjoint GPU timer');
    return records.map(({queries,...entry})=>{
      for(const [name,q] of queries){
        const us=Math.round(gl.getQueryParameter(q,gl.QUERY_RESULT)/1000);
        gl.deleteQuery(q);
        entry[name]=(entry[name]||0)+us;
      }
      return entry;
    });
  };
}
function summarizeGPU(records){
  const active=records.filter(r=>r.lamps&&!r.reset);
  if(!active.length)throw Error('No active frames');
  const stats={frames:active.length};
  for(const name of ['setup','light','expose','pyramid','film']){
    const us=active.map(r=>r[name]).filter(Number.isFinite).sort((a,b)=>a-b);
    if(!us.length||!us.at(-1))throw Error('Missing GPU timings for '+name);
    stats[name]=[us.length,...[.5,.95,1].map(q=>us[Math.ceil(q*us.length)-1]/1000)];
  }
  return stats;
}
module.exports={measureGPU,summarizeGPU};
