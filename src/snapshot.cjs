// This function is also embedded in the offline viewer. Keep it self-contained.
function merge(store, input) {
  const fail = () => { throw Error('格式、引用或版本冲突') }
  const exact = (o, keys) => {
    if (!o || typeof o !== 'object' || Array.isArray(o) ||
        Object.keys(o).sort().join(' ') !== keys.split(' ').sort().join(' ') ||
        !keys.split(' ').every(k => Object.hasOwn(o,k))) fail()
  }
  const id = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(v)
  const state = v => ['running','idle','paused','failed','unknown'].includes(v)
  exact(input,'schema deviceId revision observedAt projects agents tasks')
  const {deviceId,revision,observedAt,projects,agents,tasks}=input
  if(input.schema!==1 || !id(deviceId) || !Number.isSafeInteger(revision) || revision<1 ||
     typeof observedAt!=='string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{3})?Z$/.test(observedAt) ||
     !Number.isFinite(Date.parse(observedAt)) ||
     new Date(observedAt).toISOString()!==observedAt.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z')) fail()
  function rows(list,keys,check) {
    const ids=new Set()
    if(!Array.isArray(list)||list.length>1000) fail()
    for(const item of list){
      exact(item,keys)
      if(!id(item.id)||ids.has(item.id)||!check(item)) fail()
      ids.add(item.id)
    }
    return ids
  }
  const p=rows(projects,'id alias',x=>typeof x.alias==='string' && /^[\p{L}\p{N} _.-]{1,48}$/u.test(x.alias) && x.alias.trim())
  const a=rows(agents,'id state',x=>state(x.state))
  rows(tasks,'id projectId agentId state',x=>p.has(x.projectId)&&a.has(x.agentId)&&state(x.state))
  const old=store.get(deviceId)
  if(old && old.revision>revision) return '已忽略旧版本'
  if(old && old.revision===revision){
    const canonical=x=>JSON.stringify(x,(_,v)=>v && typeof v==='object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])) : v)
    if(canonical(old)!==canonical(input)) fail()
    return '已跳过重复版本'
  }
  store.set(deviceId,input)
  return '已导入'
}
module.exports={merge}
