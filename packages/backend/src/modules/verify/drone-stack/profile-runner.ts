import {Worker} from 'node:worker_threads';
import {validateRequest} from '@tula/simulation-engine';

let active=false;
/** Keep long searches off the HTTP event loop. One bounded worker per process. */
export async function runDroneProfile(raw:unknown,timeoutMs=120000):Promise<unknown>{
  const request=validateRequest(raw);
  if(request.action==='verify')throw Error('Use the PRISM runner');
  if(active)return {status:'UNKNOWN',reason:'DroneStack calculation already running'};
  active=true;
  let worker:Worker|undefined;
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
    const workerPath=require.resolve('./profile-worker');
    worker=new Worker(workerPath,{
      workerData:request,
      execArgv:workerPath.endsWith('.ts')?['-r','ts-node/register','-r','tsconfig-paths/register']:[],
      resourceLimits:{maxOldGenerationSizeMb:256},
    });
    const job=worker;
    return await new Promise<unknown>((resolve)=>{
      timer=setTimeout(()=>resolve({status:'UNKNOWN',reason:'Calculation time limit exceeded'}),timeoutMs);
      job.once('message',(msg:{ok:boolean;data?:unknown;error?:string})=>resolve(msg.ok?msg.data:{status:'ERROR',reason:msg.error??'Worker failed'}));
      job.once('error',(e)=>resolve({status:'ERROR',reason:e instanceof Error?e.message:String(e)}));
      job.once('exit',(code)=>resolve({status:'UNKNOWN',reason:`Worker exited before returning results (${code})`}));
    });
  }finally{
    if(timer)clearTimeout(timer);
    try{if(worker)await worker.terminate();}finally{active=false;}
  }
}
