import {spawn} from 'node:child_process';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {DroneStack,validateRequest} from '@tula/simulation-engine';

let running=false;
type ProcessReport={stdout:string;stderr:string;code:number|string|null;signal:string|null;limit:'time'|'output'|null;started:boolean;elapsedMs:number};
/** Server-defined executable, no shell, bounded output and timeout. Linux kills the entire process group. */
function command(bin:string,args:string[],cwd:string,timeout:number):Promise<ProcessReport>{
  return new Promise(resolve=>{
    const startedAt=Date.now(), group=process.platform!=='win32';
    const child=spawn(bin,args,{cwd,detached:group,stdio:['ignore','pipe','pipe'],shell:false});
    let stdout='',stderr='',bytes=0,limit:ProcessReport['limit']=null,started=false,settled=false;
    const kill=()=>{try{if(group&&child.pid)process.kill(-child.pid,'SIGKILL');else child.kill('SIGKILL');}catch{/* process already exited */}};
    const timer=setTimeout(()=>{limit='time';kill();},timeout);
    const finish=(code:number|string|null,signal:string|null)=>{if(settled)return;settled=true;clearTimeout(timer);resolve({stdout,stderr,code,signal,limit,started,elapsedMs:Date.now()-startedAt});};
    child.once('spawn',()=>{started=true;});
    const capture=(which:'stdout'|'stderr')=>(chunk:Buffer)=>{bytes+=chunk.length;if(bytes>8*1024*1024){limit='output';kill();return;}if(which==='stdout')stdout+=chunk.toString('utf8');else stderr+=chunk.toString('utf8');};
    child.stdout.on('data',capture('stdout'));child.stderr.on('data',capture('stderr'));
    child.once('error',(e:NodeJS.ErrnoException)=>finish(e.code??'SPAWN_ERROR',null));
    child.once('close',(code,signal)=>finish(code,signal));
  });
}
export async function verifyDroneStack(raw:unknown,timeoutMs=120000){
  const r=validateRequest(raw); if(r.action!=='verify')throw Error('Expected verify');
  if(running)return {status:'UNKNOWN',reason:'PRISM busy'};
  running=true;let dir:string|undefined;
  try{
    const generated=DroneStack.compileCompact(r.spec,r.encoding??'counter');
    const hash=createHash('sha256').update(JSON.stringify(r.spec)).digest('hex');
    dir=await mkdtemp(join(tmpdir(),'tula-drone-stack-'));
    await writeFile(join(dir,'model.pm'),generated.model);await writeFile(join(dir,'model.props'),generated.properties);
    const bin=process.env.PRISM_BIN||'prism';
    const run=await command(bin,['model.pm','model.props'],dir,timeoutMs);
    // Record actual solver metadata if printed. Do not infer a certified error bound.
    const version=(run.stdout.match(/^PRISM\s+version\s+([^\r\n]+)/im)??run.stdout.match(/^Version:\s*([^\r\n]+)/im))?.[1]?.trim()??null;
    const log={...run,solverVersion:version,executable:bin,args:['model.pm','model.props'],timeoutMs,specSha256:hash,manifest:generated.manifest,queries:generated.queries,model:generated.model,properties:generated.properties};
    if(run.limit)return {status:'UNKNOWN',reason:run.limit==='time'?'PRISM timeout':'PRISM output limit exceeded',...log};
    const oom=/Out of memory|OutOfMemoryError/i.test(run.stdout+'\n'+run.stderr);
    if(run.code!==0)return {status:(run.signal||oom)?'UNKNOWN':'ERROR',reason:oom?'PRISM out of memory':'PRISM process failed or unavailable',...log};
    const results=DroneStack.parsePrismOutput(run.stdout+'\n'+run.stderr,0,generated.queries.length);
    if(results.some(x=>x.status==='ERROR'))return {status:'ERROR',reason:'PRISM reported an error',results,...log};
    if(results.length!==generated.queries.length||results.some(x=>x.status!=='VALUE'))return {status:'UNKNOWN',reason:'Missing or invalid quantitative results',results,...log};
    const values=results.map(x=>x.status==='VALUE'?x.value:NaN);
    if(values.some(x=>x<0))return {status:'ERROR',reason:'Negative reward result for nonnegative reward structure',results,...log};
    const metrics=DroneStack.contractFromValues(values.slice(0,3),values[3],generated.manifest.config);
    return {status:'VALUE',contractStatus:'UNKNOWN',metrics,results,...log,note:'No independently justified error bound supplied; pointPass is not formal confirmation.'};
  }finally{try{if(dir)await rm(dir,{recursive:true,force:true});}finally{running=false;}}
}
