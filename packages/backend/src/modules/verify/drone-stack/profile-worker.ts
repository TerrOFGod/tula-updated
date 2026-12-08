import {parentPort,workerData} from 'node:worker_threads';
import {executeProfile} from '@tula/simulation-engine';
if(!parentPort)throw Error('Worker only');
try{parentPort.postMessage({ok:true,data:executeProfile(workerData)});}
catch(e){parentPort.postMessage({ok:false,error:e instanceof Error?e.message:'DroneStack worker error'});}
