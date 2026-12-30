// Run with node --test tests/demo.cjs. Only run trusted local demo code.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const html = require('node:fs').readFileSync(__dirname+'/../examples/index.html','utf8')
function start(){
  const nodes=Object.fromEntries(['nav','devices','page','log','dialog'].map(id=>[id,{}]))
  Object.assign(nodes.dialog,{showModal(){this.open=true},close(){this.open=false}})
  const context=vm.createContext({document:{getElementById:id=>nodes[id],addEventListener(){},querySelector:()=>null}})
  const run=code=>vm.runInContext(code,context)
  run(html.match(/<script>([\s\S]*?)<\/script>/)[1])
  const press=data=>{context.data=data;run('click({target:{closest:()=>({dataset:data})}})')}
  const go=(action,key='')=>{press({do:action,key});press({answer:'yes'})}
  return {run,nodes,press,go}
}
const state="JSON.stringify([projects,agents,tasks,jobs,tools,recycle])"
test('eight pages render, unknown quota stays unknown',()=>{
  const {run,nodes,press}=start()
  const ids=run('Object.keys(pages).join()').split(',')
  assert.equal(ids.length,8)
  for(const id of ids){
    press({page:id})
    assert.match(nodes.page.innerHTML,/class="(card|list)/)
    assert.doesNotMatch(nodes.page.innerHTML,/undefined|null|NaN/)
  }
  press({page:'quota'})
  assert.match(nodes.page.innerHTML,/未知/)
})
test('preview and cancel change nothing',()=>{
  const {run,nodes,press}=start(),before=run(state)
  for(const [action,key] of [['job','A/j1'],['pauseAll',''],['agent','A/Alpha'],['dispatch','A/p1'],['tool','A/t1/Beta'],['restore','A/r2']]){
    press({do:action,key})
    assert.equal(nodes.dialog.open,true)
    assert.equal(run(state),before)
    press({answer:'no'})
    assert.equal(run(state),before)
  }
  press({answer:'yes'})
  assert.equal(run(state),before)
})
test('same task name, independent devices',()=>{
  const {run,go}=start()
  go('job','A/j1')
  assert.equal(run("find(jobs,'A/j1').on"),false)
  assert.equal(run("find(jobs,'B/j1').on"),true)
})
test('offline controls disabled, actions blocked and never queued',()=>{
  const {run,nodes,press,go}=start()
  press({device:'A'});press({page:'jobs'});press({link:'A'})
  assert.doesNotMatch(nodes.page.innerHTML,/设备 B/)
  assert.equal(nodes.page.innerHTML.match(/<button/g).length,nodes.page.innerHTML.match(/disabled/g).length)
  const before=run(state)
  go('job','A/j1');go('agent','A/Alpha');go('dispatch','A/p1');go('pauseAll')
  press({link:'A'})
  assert.equal(run(state),before)
})
test('stale preview is rejected after a disconnect',()=>{
  const {run,press}=start(),before=run(state)
  press({do:'job',key:'A/j1'})
  run("link('A');link('A')")
  assert.match(run('confirmPending()'),/重新预览/)
  assert.equal(run(state),before)
})
test('route changes apply only to new work and stop without a backup',()=>{
  const {run,go}=start()
  go('agent','A/Alpha')
  assert.equal(run("tasks[0].owner"),'Alpha')
  go('dispatch','A/p1')
  assert.equal(run('tasks.at(-1).owner'),'Beta')
  assert.equal(run("nextOwner(find(projects,'B/p1'))"),'Alpha')
  go('agent','A/Alpha')
  assert.equal(run("nextOwner(find(projects,'A/p1'))"),'Alpha')
  assert.equal(run('tasks.at(-1).owner'),'Beta')
  go('agent','B/Gamma')
  assert.equal(run("nextOwner(find(projects,'B/p3'))"),null)
  assert.equal(run("plan('dispatch','B/p3')"),null)
})
test('bulk pause skips protected jobs and restores only its own changes',()=>{
  const {run,go}=start(),on=()=>run("jobs.map(j=>j.on?1:0).join('')")
  assert.equal(on(),'101111')
  go('pauseAll')
  assert.equal(on(),'001001')
  go('job','B/j1');go('job','B/j1')
  go('resumeAll')
  assert.equal(on(),'101011')
  assert.equal(run("find(jobs,'A/j2').on"),false)
})
test('tool switch touches one agent, restore never overwrites',()=>{
  const {run,nodes,go}=start()
  go('tool','A/t1/Beta')
  assert.equal(run("JSON.stringify(tools.map(t=>Object.values(t.on)))"),'[[true,false,false],[true,false,false],[true,false,true]]')
  go('restore','A/r2')
  assert.match(nodes.log.textContent,/周报草稿（恢复）\.md/)
  assert.equal(run("recycle.length"),2)
})
