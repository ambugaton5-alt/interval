import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

function boot() {
  const data=new Map(), events=[], listeners={};
  const w={
    document:{body:{appendChild(){}},createElement:()=>({click(){}}),addEventListener(){}},
    URL,Blob,location:{host:'localhost'},setTimeout(){},
    localStorage:{get length(){return data.size},key:i=>[...data.keys()][i],
      getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
    CustomEvent:class {constructor(type,args){this.detail=args.detail}},
    dispatchEvent:e=>events.push(e.detail),
    addEventListener:(k,fn)=>listeners[k]=fn,removeEventListener(){}
  };
  w.window=w.top=w;
  vm.runInNewContext(readFileSync('dev/src/page/blocks/00-iv-store.js','utf8'),w);
  const store=w.IntervalStore;
  store.setJSON('interval.prefs.v1',{volume:0});
  store.set('interval.lit','1');
  return {w,data,events,listeners,store};
}
test('only reopening the exact, valid backup updates the verified date',async()=>{
  const {store,data}=boot();
  const text=store.exportText(false);
  assert.deepEqual(JSON.parse(text).device,[]);
  assert.deepEqual(JSON.parse(store.exportText()).device,['interval.lit']);
  data.set('interval.backup.v1','{"how":"file","at":1}');
  assert.equal(await store.saveBackup(text),'requested');
  assert.equal(store.verifyBackup(text+' '),'mismatch');
  assert.equal(store.lastBackup(),null);
  assert.equal(store.verifyBackup(text),'verified');
  const date=store.lastBackup().at;
  const other=boot().store;
  assert.ok(other.stage(other.read(text).backup));
  assert.equal(store.lastBackup().at,date);
});
test('the native queue distinguishes cancellation, failed writes and close confirmation',async()=>{
  const {w,events,listeners,store}=boot();
  vm.runInNewContext(readFileSync('dev/android/export.js','utf8'),w);
  const sent=[], port={postMessage:s=>sent.push(s),close(){}};
  listeners.message({data:'interval-save',ports:[port]});
  const save=name=>store.saveBlob(new Blob([]),name);
  const first=save('a'), second=save('b'), third=save('c');
  assert.deepEqual(sent,['save:a']);
  const reply=data=>port.onmessage({data});
  await reply('cancelled');
  await reply('next'); await reply('failed');
  await reply('next'); await reply('confirmed');
  assert.deepEqual(sent,['save:a','save:b','end','save:c','end']);
  assert.deepEqual(await Promise.all([first,second,third]),['cancelled','failed','confirmed']);
  assert.equal(new Set(events.map(e=>e.id)).size,3);
  assert.equal(events.filter(e=>e.state==='writing').length,2);
  const interrupted=save('d');
  listeners.pagehide();
  assert.equal(await interrupted,'failed');
  assert.equal(store.lastBackup(),null);
});
