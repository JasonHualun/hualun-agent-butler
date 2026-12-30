const fs=require('node:fs')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const {merge}=require('./snapshot.cjs')
const tools=Object.freeze({
  claude:'Claude Code',codex:'Codex',gemini:'Gemini CLI',
  qwen:'Qwen Code',kimi:'Kimi Code CLI',codebuddy:'CodeBuddy Code',
  traecli:'TRAE CLI',qodercn:'Qoder CLI CN',dsh:'DeepSeek Harness'
})
function probe(dir, names=[]){
  if(!dir || names.some(n=>typeof n!=='string'||!Object.hasOwn(tools,n))) throw Error()
  const root=fs.realpathSync(dir)
  if(!fs.statSync(root).isDirectory()) throw Error()
  function regular(file,kind){
    try {return fs.lstatSync(file)[kind]()} catch(e){if(e.code==='ENOENT')return false;throw e}
  }
  const agents=[...new Set(names)].map(name=>{
    const found=process.env.PATH.split(path.delimiter).some(d=>{
      if(!path.isAbsolute(d))return false
      return (process.platform==='win32'?['.exe','.cmd','.bat']:['']).some(ext=>{
        try{
          const f=path.join(d,name+ext)
          fs.accessSync(f,fs.constants.X_OK)
          return fs.statSync(f).isFile()
        }catch{return false}
      })
    })
    return [name,found?'已发现 · 活动未知':'PATH 未发现']
  })
  const rules=['AGENTS.md','CLAUDE.md','GEMINI.md'].filter(n=>regular(path.join(root,n),'isFile'))
  let git='未检测到根目录 Git 标记'
  const marker=path.join(root,'.git')
  if(regular(marker,'isDirectory')||regular(marker,'isFile')){
    const env={...process.env,GIT_OPTIONAL_LOCKS:'0',GIT_TERMINAL_PROMPT:'0'}
    for(const k of Object.keys(env))if(/^GIT_(DIR|WORK_TREE|INDEX_FILE|COMMON_DIR|OBJECT_DIRECTORY)$/.test(k))delete env[k]
    const result=spawnSync('git',['-c','core.fsmonitor=false','status','--porcelain=v1','-z','--ignore-submodules=all'],
      {cwd:root,env,timeout:5000,maxBuffer:4194304})
    git=result.status!==0?'未知 · Git 查询失败':result.stdout.length?'有改动':'无改动'
  }
  return {git,rules,agents,time:new Date().toISOString()}
}
function render(data){
  const html=fs.readFileSync(path.join(__dirname,'viewer.html'),'utf8')
  return html.replace('/*INSERT*/',()=>merge.toString()+'\nconst local='+JSON.stringify(data).replaceAll('<','\\u003c'))
}
if(require.main===module){
  if(process.argv.length===3 && process.argv[2]==='--list'){
    for(const [name,label] of Object.entries(tools))console.log(name+' · '+label)
  }else try{process.stdout.write(render(probe(process.argv[2],process.argv.slice(3))))}
  catch{console.error('检查项目目录与权限。用法 node src/report.cjs <目录> [命令名 ...]。用 --list 查看可选名称');process.exitCode=1}
}
module.exports={probe,render}
