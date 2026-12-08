import {CAP, Theta, Triple, localStates, localOutcomes, rng, validate, THETA0} from './model';
import {Config, check} from './stack';
import {metrics, Metrics, LO, HI, BALANCED} from './balance';
// Fixed P0 policy; exact local branch order and one RNG draw per agent/tick as v0.2.
export function evaluateSlots(c:Config,N:number,K:number,seed:number,keep=false){
 check(c); if(c.policy!=='P0')throw Error('P0 only'); if(!Number.isSafeInteger(N)||N<1||!Number.isSafeInteger(K)||K<1)throw RangeError('N/K');
 const random=rng(seed),cs=c.counts.flatMap((n,i)=>Array(n).fill(i) as number[]),M=cs.length,ss=[0,1,2].map(localStates),maps=ss.map(s=>new Map(s.map((x,i)=>[x.join(','),i])));
 const offsets=[0,ss[0].length,ss[0].length+ss[1].length],L=ss.reduce((s,v)=>s+v.length,0),charge=new Int8Array(L),strand=new Uint8Array(L),ends=new Int32Array(L*6),prob=new Float64Array(L*6),reward=new Uint8Array(L*6),num=new Uint8Array(L*2);
 for(let i=0;i<3;i++)for(let j=0;j<ss[i].length;j++){const x=ss[i][j],id=offsets[i]+j;charge[id]=(x[0]==='base'&&x[2]<c.theta[i+6])?x[2]:-1;strand[id]=+(x[0]==='strand');for(let o=0;o<2;o++){const bs=localOutcomes(i,x,c.theta,!!o);num[id*2+o]=bs.length;let cum=0;for(let k=0;k<bs.length;k++){const b=bs[k],ix=(id*2+o)*3+k;cum+=b.probability;prob[ix]=cum;ends[ix]=offsets[i]+maps[i].get(b.next.join(','))!;reward[ix]=b.production;}}}
 const init=cs.map(i=>offsets[i]+CAP[i]),st=new Int32Array(M),next=new Int32Array(M),eligible=new Int32Array(M),chosen=new Uint8Array(M),D=[0,0,0];let S=0;const samples:number[][]=[];
 for(let run=0;run<N;run++){st.set(init);const d=[0,0,0];let s=0;for(let k=0;k<K;k++){let len=0;chosen.fill(0);for(let i=0;i<M;i++){const id=st[i],b=charge[id];s+=strand[id];if(b>=0){let j=len;while(j>0&&charge[st[eligible[j-1]]]>b){eligible[j]=eligible[j-1];j--;}eligible[j]=i;len++;}}for(let j=0;j<Math.min(len,c.slots);j++)chosen[eligible[j]]=1;for(let i=0;i<M;i++){const row=st[i]*2+chosen[i],base=row*3,u=random();let j=0;while(j<num[row]-1&&u>=prob[base+j])j++;next[i]=ends[base+j];d[cs[i]]+=reward[base+j];}st.set(next);}for(let i=0;i<3;i++)D[i]+=d[i];S+=s;if(keep)samples.push([...d,s]);}
 return {...metrics(D.map(x=>x/N),S/N,M,'normalized'),samples};
}
// Feasibility merit: <=1 iff all three normalized point constraints hold (Q>0).
// Optimizer favors a margin rather than mere crossing of thresholds.
export function merit(x:Metrics,M:number){return Math.max(x.B/.05,4*M/Math.max(x.Q,1e-12),x.S/(M/30));}
export interface SearchRow {call:number;theta:Theta;score:Metrics;merit:number;simulationSeed:number}
export function searchSlots(counts:Triple,slots:number,seed:number,budget=220,N=96,K=200,warm:Theta[]=[]){
 if(!Number.isSafeInteger(budget)||budget<5)throw RangeError('budget');const random=rng(seed),M=counts.reduce((a,b)=>a+b,0);
 const rand=()=>LO.map((l,i)=>l+Math.floor(random()*(HI[i]-l+1)));const normal=()=>Math.sqrt(-2*Math.log(Math.max(Number.MIN_VALUE,random())))*Math.cos(2*Math.PI*random());
 const mutate=(t:Theta)=>{const a=t.map((v,i)=>Math.max(LO[i],Math.min(HI[i],v+(random()<.45?Math.round(normal()):0))));if(a.every((v,i)=>v===t[i])){const i=Math.floor(random()*9);a[i]=t[i]===HI[i]?t[i]-1:t[i]+1;}return a;};
 const history:SearchRow[]=[];const ev=(theta:Theta)=>{validate(theta);const simulationSeed=Math.floor(random()*0x100000000);const {samples,...score}=evaluateSlots({counts,theta,slots,policy:'P0'},N,K,simulationSeed);const row={call:history.length+1,theta,score,merit:merit(score,M),simulationSeed};history.push(row);return row;};
 const cmp=(a:SearchRow,b:SearchRow)=>a.merit-b.merit||a.score.F-b.score.F||a.call-b.call;
 const init=[...warm,BALANCED,THETA0];let pop=Array.from({length:5},(_,i)=>ev(init[i]??rand())).sort(cmp);
 while(history.length<budget){const offspring=[];for(let j=0;j<5&&history.length<budget;j++)offspring.push(ev(random()<.10?rand():mutate(pop[Math.floor(random()*pop.length)].theta)));pop=pop.concat(offspring).sort(cmp).slice(0,5);}
 return {counts,slots,seed,budget,N,K,best:pop[0],history};
}
// DS-BND-01 necessary bound. Rational numerator/denominator used to avoid boundary rounding.
// Q <= ((30n+2hK)+(62/3)n+8(n/10)) / (5425/432).
export function energyBound(n:number,h:number,K=200){if(!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(h)||h<1||!Number.isSafeInteger(K)||K<1)throw RangeError('n/h/K');const numerator=(772*n+30*h*K)*432,denominator=15*5425;return {Qmax:numerator/denominator,excluded:numerator<12*n*denominator,numerator,denominator};}
// Certified finite-horizon Lagrange bound, independently checked by validation/check_certificate.py.
// Scope: unchanged morphology, local parameter ranges and semantics; equal positive stacks, K=200,
// normalized contract, full initial batteries, charging <= h agents/tick. Valid for P0 or P1.
// This is a necessary condition only, not a feasibility guarantee.
export const CERTIFIED_RATIO={numerator:159659909n,denominator:388000000n};
export function certifiedLowerSlots(n:number,K=200){if(!Number.isSafeInteger(n)||n<1||K!==200)throw RangeError('certificate scope: n positive, K=200');const a=CERTIFIED_RATIO.numerator*BigInt(n),d=CERTIFIED_RATIO.denominator;return Number((a+d-1n)/d);}
export function capacityPlan(n:number,confirmedUpper?:number){const lower=certifiedLowerSlots(n);const upper=confirmedUpper??3*n;if(!Number.isSafeInteger(upper)||upper<lower||upper>3*n)throw RangeError('upper');return {lower,upper,excluded:Array.from({length:lower-1},(_,i)=>i+1),toInvestigate:Array.from({length:upper-lower+1},(_,i)=>i+lower)};}
