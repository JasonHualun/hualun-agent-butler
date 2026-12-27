// Run with node --test tests/demo.cjs. Only run trusted local demo code.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const html = require('node:fs').readFileSync(__dirname+'/../examples/index.html','utf8')
function start(){
  const nodes={filters:{},grid:{},log:{}}
  const context=vm.createContext({document:{getElementById:id=>nodes[id]}})
  const run=code=>vm.runInContext(code,context)
  run(html.match(/<script>([\s\S]*?)<\/script>/)[1])
  return {run,nodes}
}
test('same task name, independent devices',()=>{
  const {run}=start()
  run("act('A','pause')")
  assert.equal(run('devices[0].paused && !devices[1].paused'),true)
  run("act('A','pause')")
  assert.equal(run('devices[0].paused'),false)
})
test('offline controls disabled, actions blocked and never queued',()=>{
  const {run,nodes}=start()
  run("filter='A';act('A','link')")
  assert.equal(nodes.grid.innerHTML.match(/disabled/g).length,3)
  assert.doesNotMatch(nodes.grid.innerHTML,/设备 B/)
  const before=run('JSON.stringify(devices)')
  run("act('A','pause');act('A','switch');act('A','new')")
  assert.equal(run('JSON.stringify(devices)'),before)
  run("act('A','link')")
  assert.doesNotMatch(nodes.grid.innerHTML,/disabled/)
  assert.equal(run('devices[0].jobs'),0)
})
test('route changes apply only to new work',()=>{
  const {run,nodes}=start()
  run("act('A','switch');act('A','new')")
  assert.match(nodes.log.textContent,/Beta/)
  assert.equal(run('devices[0].owner'),'Alpha')
  assert.equal(run('devices[1].next'),'Alpha')
})
