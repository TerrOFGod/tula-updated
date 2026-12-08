import {checkUniformDecimalError} from './interval';
export {checkCertifiedIntervals} from './interval';
import {Config,CompactSpec,compactSpec,fromCompactSpec,simulateStack,check} from './stack';
import {Encoding,exportPrism} from './prism';
export type Result = {status:'TRUE'|'FALSE';raw:string}|{status:'VALUE';value:number;raw:string}|{status:'UNKNOWN'|'ERROR';reason:string};
// Accept only a full recognized result; never cast a number to boolean.
export function parsePrismOutput(stdout:string,exitCode:number|null,expected:number):Result[]{
 if(exitCode!==0||/(^|\n)\s*(Error|Exception):/im.test(stdout))return [{status:'ERROR',reason:'PRISM failed or exited abnormally'}];
 const matches=[...stdout.matchAll(/^Result:\s*(.+?)\s*$/gm)];
 if(matches.length!==expected)return [{status:'UNKNOWN',reason:`Expected ${expected} results, received ${matches.length}`}];
 return matches.map(m=>{const x=m[1].trim();if(x==='true'||x==='false')return {status:x==='true'?'TRUE':'FALSE',raw:x};const numMatch=x.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)(?:\s*\([^)\r\n]+\))?$/);if(numMatch&&Number.isFinite(Number(numMatch[1])))return {status:'VALUE',value:Number(numMatch[1]),raw:x};return {status:'UNKNOWN',reason:`Unrecognized or nonfinite result: ${x}`};});
}
export function contractFromValues(D:number[],S:number,config:Config,absoluteError?:number){
 check(config);if(D.length!==3||D.some(x=>!Number.isFinite(x)||x<0)||!Number.isFinite(S)||S<0)throw Error('Invalid rewards');
 const Q=D.reduce((a,b)=>a+b,0),B=Q?D.reduce((s,d)=>s+Math.abs(d/Q-1/3),0):4/3,M=config.counts.reduce((a,b)=>a+b,0);
 const margins=[Q-4*M,M/30-S,...D.flatMap(d=>[43*Q-120*d,120*d-37*Q])];
 // Error bound must be justified externally for EACH of D1,D2,D3,S.
 // coefficient L1: 3 for Q, 1 for S, 163 for upper, 157 for lower.
 let status='UNKNOWN';
 if(absoluteError!==undefined&&Number.isFinite(absoluteError)&&absoluteError>=0)status=checkUniformDecimalError([...D,S],absoluteError,M).status;
 return {status,Q,B,S,pointPass:Q>=4*M&&S<=M/30&&B<=.05,margins,absoluteError:absoluteError??null};
}
// UI projection only. Does not claim compatibility with current Tula's native graph schema.
export function projectCompact(s:CompactSpec){const c=fromCompactSpec(s);return {profile:'drone-stack/p0-v0.5',spec:s,nodes:[...s.stacks.map((x,i)=>({id:x.id,type:'droneStack',position:{x:220*i,y:0},data:{classId:x.classId,count:x.count,abstractionId:x.abstractionId,abstractionVersion:x.abstractionVersion}})),{id:s.station.id,type:'chargingStation',position:{x:220,y:180},data:{slots:c.slots}},{id:s.economy.id,type:'economy',position:{x:220,y:340},data:{horizon:s.economy.horizon}}],edges:[...s.stacks.map(x=>({id:`service_${x.id}`,source:x.id,target:s.station.id,kind:'service'})),...s.stacks.map(x=>({id:`reward_${x.id}`,source:x.id,target:s.economy.id,kind:'reward'}))]};}
export function compileCompact(s:CompactSpec,encoding:Encoding){return exportPrism(fromCompactSpec(s),encoding,s.economy.horizon);}
export function simulateCompact(s:CompactSpec,N:number,seed:number){return simulateStack(fromCompactSpec(s),N,s.economy.horizon,seed);}
export {compactSpec};

import {searchSlots,capacityPlan} from './structural';
/** Search only. Result is a candidate, not a verified configuration. */
export function searchCompact(s:CompactSpec,seed:number,budget=220,N=96){const c=fromCompactSpec(s);if(c.policy!=='P0')throw Error('UNSUPPORTED_POLICY');if(!Number.isSafeInteger(N)||N<1)throw RangeError('N');const result=searchSlots(c.counts,c.slots,seed,budget,N,s.economy.horizon,[c.theta]);return {status:'CANDIDATE' as const,search:result,candidate:compactSpec({...c,theta:result.best.theta})};}
/** DS-BND-02 is an analytical lower bound, not a certificate of sufficiency. */
export function planCapacity(s:CompactSpec){const c=fromCompactSpec(s),[a,b,d]=c.counts;if(a!==b||a!==d||s.economy.horizon!==200)return {status:'UNKNOWN' as const,reason:'DS-BND-02 outside declared scope'};return {status:'ANALYTICAL_LOWER_BOUND' as const,...capacityPlan(a)};}
