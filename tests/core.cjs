const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const {merge}=require('../src/snapshot.cjs')
const {probe,render}=require('../src/report.cjs')
const {router,decide}=require('../src/router.cjs')
const sample=require('../examples/snapshot.json')
function temp(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hualun-test-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  return dir
}
test('git signals without private names, contents or absolute paths',t=>{
  const d=temp(t)
  assert.match(probe(d).git,/未检测/)
  execFileSync('git',['init','-q',d])
  assert.equal(probe(d).git,'无改动')
  fs.writeFileSync(path.join(d,'AGENTS.md'),'fictional-private')
  fs.writeFileSync(path.join(d,'secret-file'),'')
  const result=probe(d,['codex'])
  assert.equal(result.git,'有改动')
  assert.deepEqual(result.rules,['AGENTS.md'])
  const html=render(result)
  assert.ok(!html.includes(d))
  assert.doesNotMatch(html,/fictional-private|secret-file|INSERT/)
  new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1])
  assert.throws(()=>probe(d,['unknown']))
})
test('snapshot isolation, revision and duplicate handling',()=>{
  const s=new Map()
  merge(s,sample)
  merge(s,{...sample,deviceId:'demo-b'})
  assert.equal(s.size,2)
  assert.match(merge(s,sample),/重复/)
  assert.throws(()=>merge(s,{...sample,tasks:[]}))
  merge(s,{...sample,revision:2})
  assert.match(merge(s,sample),/旧/)
})
test('reject invalid data before mutating store',()=>{
  const s=new Map()
  for(const patch of [{path:'private'},{revision:0},{schema:2},{observedAt:'bad'},
    {agents:[]},{projects:[...sample.projects,...sample.projects]},
    {projects:[{id:'p1',alias:'<img>'}]},{agents:[{...sample.agents[0],extra:1}]}])
    assert.throws(()=>merge(s,{...sample,...patch}))
  assert.equal(s.size,0)
})
const task={project:'p',id:'t1',mode:'read',input:'text',kind:'new'}
function policy(){
  const entry=()=>({paused:false,ready:true,grants:['p/read/text']})
  return {project:'p',primary:'A',backup:'B',agents:{A:entry(),B:entry()}}
}
test('reject unsafe fallback, unknown state, wrong project and session transfer',()=>{
  const p=policy()
  p.agents.A.paused=true
  for(const patch of [{input:'audio'},{mode:'edit'},{project:'q'},{kind:'resume'}])
    assert.throws(()=>decide(p,{...task,...patch}))
  p.agents.B.paused=true
  assert.throws(()=>decide(p,task))
  delete p.agents.A.paused
  assert.throws(()=>decide(p,task))
})
test('one owner across duplicate, pause, restart and restoration',async t=>{
  const p=policy(),calls=[],db=path.join(temp(t),'test.db')
  const start=()=>router(db,()=>p,(owner,job)=>{
    calls.push(owner)
    return {...job,owner,accepted:true}
  })
  let r=start()
  try{
    const receipts=await Promise.all([r.submit(task),r.submit(task)])
    assert.equal(receipts[0].state,'accepted')
    assert.equal(receipts[1].replayed,true)
    p.agents.A.paused=true
    await r.submit({...task,id:'t2'})
  }finally{r.close()}
  r=start()
  try{
    p.agents.A.paused=false
    assert.equal((await r.submit({...task,id:'t2'})).owner,'B')
    await assert.rejects(r.submit({...task,mode:'edit'}))
    await r.submit({...task,id:'t3'})
    assert.deepEqual(calls,['A','B','A'])
  }finally{r.close()}
})
test('lost acknowledgement never triggers another launch',async()=>{
  let calls=0
  const r=router(':memory:',policy,()=>{calls++;throw Error('lost')})
  try{
    await assert.rejects(r.submit(task))
    assert.equal((await r.submit(task)).state,'pending')
    assert.equal(calls,1)
  }finally{r.close()}
})
test('offline report imports the fixture and rejects an oversized file',async()=>{
  const el=()=>({children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]}})
  const nodes={}
  const document={createElement:el,querySelector:key=>nodes[key]??=el()}
  const html=render({git:'unknown',rules:[],agents:[],time:sample.observedAt})
  require('node:vm').runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document})
  const load=size=>nodes.input.onchange({target:{files:[{size,text:async()=>JSON.stringify(sample)}]}})
  await load(500)
  assert.equal(nodes.output.textContent,'已导入')
  assert.equal(nodes['#devices'].children.length,1)
  await load(500)
  assert.match(nodes.output.textContent,/重复/)
  await load(1048577)
  assert.match(nodes.output.textContent,/未导入/)
  assert.equal(nodes['#devices'].children.length,1)
})
test('catalog lists nine tools without a project and rejects unknown names',t=>{
  const file=path.resolve(__dirname,'../src/report.cjs')
  const names=execFileSync(process.execPath,[file,'--list'],{encoding:'utf8'}).trim().split('\n').map(s=>s.split(' ')[0])
  assert.deepEqual(names,['claude','codex','gemini','qwen','kimi','codebuddy','traecli','qodercn','dsh'])
  const d=temp(t)
  assert.deepEqual(probe(d).agents,[])
  for(const name of ['constructor','__proto__','workbuddy','../kimi'])assert.throws(()=>probe(d,[name]))
})
test('six CLI entries are checked but never executed',t=>{
  const d=temp(t)
  const names=['qwen','kimi','codebuddy','traecli','qodercn','dsh']
  for(const name of names)fs.writeFileSync(path.join(d,name+(process.platform==='win32'?'.cmd':'')),
    process.platform==='win32'?'@echo started > ran.txt':'#!/bin/sh\necho started > ran.txt',{mode:0o755})
  const html=execFileSync(process.execPath,[path.resolve(__dirname,'../src/report.cjs'),d,...names,'kimi'],
    {cwd:d,encoding:'utf8',env:{...process.env,PATH:d}})
  assert.equal(fs.existsSync(path.join(d,'ran.txt')),false)
  const data=JSON.parse(html.match(/const local=(.*)/)[1])
  assert.deepEqual(data.agents,names.map(n=>[n,'已发现 · 活动未知']))
  assert.ok(!html.includes(d))
})
