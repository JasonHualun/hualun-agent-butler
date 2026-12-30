// One trusted launcher per project. The policy comes from the host, never the task.
const {DatabaseSync}=require('node:sqlite')
const valid=s=>typeof s==='string' && /^[A-Za-z0-9_-]{1,64}$/.test(s)
function decide(policy,task){
  const {project,primary,agents}=policy
  if(!valid(project)||task.project!==project||!valid(task.id)||!valid(primary)||
    !['read','edit'].includes(task.mode)||!['text','image','audio'].includes(task.input)||
    task.kind!=='new') throw Error('invalid or non-new request')
  const get=id=>valid(id)&&Object.hasOwn(agents,id)&&agents[id]
  const first=get(primary)
  if(!first||typeof first.paused!=='boolean')throw Error('unknown primary')
  const owner=first.paused?policy.backup:primary
  const target=get(owner)
  if(!target||target.paused!==false||target.ready!==true||
    !Array.isArray(target.grants)||!target.grants.includes([project,task.mode,task.input].join('/')))
    throw Error('no compatible runner')
  return owner
}
function router(file,readPolicy,launch){
  const db=new DatabaseSync(file)
  db.exec(`CREATE TABLE IF NOT EXISTS claims(
    project TEXT,id TEXT,mode TEXT,input TEXT,owner TEXT,state TEXT,PRIMARY KEY(project,id))`)
  const find=db.prepare('SELECT * FROM claims WHERE project=? AND id=?')
  const claim=db.prepare("INSERT OR IGNORE INTO claims VALUES(?,?,?,?,?,'pending')")
  const ack=db.prepare("UPDATE claims SET state='accepted' WHERE project=? AND id=?")
  return {
    close:()=>db.close(),
    async submit(request){
      const {project,id,mode,input,kind}=request
      const task=Object.freeze({project,id,mode,input,kind})
      if(!valid(project)||!valid(id)||kind!=='new')throw Error('invalid request')
      const prior=()=>{
        const row=find.get(project,id)
        if(!row||row.mode!==mode||row.input!==input)throw Error('request conflict')
        return {...row,replayed:true}
      }
      if(find.get(project,id))return prior()
      const owner=decide(readPolicy(),task)
      if(!claim.run(project,id,mode,input,owner).changes)return prior()
      // A crash or missing receipt leaves a pending claim. Never retry implicitly.
      const receipt=await launch(owner,task)
      if(receipt?.owner===owner&&receipt.project===project&&receipt.id===id&&receipt.accepted===true)
        ack.run(project,id)
      return {...find.get(project,id),replayed:false}
    }
  }
}
module.exports={decide,router}
