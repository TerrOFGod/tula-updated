export type Mode = 'base'|'go'|'work'|'back'|'strand';
export type Local = readonly [Mode, number, number];
export type State = readonly [Local,Local,Local];
export type Triple = readonly [number,number,number];
export type Theta = readonly number[];
export const CAP = Object.freeze([8,10,12]);
export const V = Object.freeze([.95,.9,.85]);
export const PI = Object.freeze([.1,.15,.2]);
export const THETA0 = Object.freeze([2,2,2,2,2,2,8,10,12]);
export interface LocalOutcome { probability:number; next:Local; production:number }
export interface Outcome { probability:number; nextState:State; rewards:{production:Triple; strand:number} }
export function validate(theta:Theta):void {
 if(theta.length!==9 || theta.some((x,j)=>!Number.isInteger(x)||x<[0,0,0,1,1,1,4,4,4][j]||x>[6,6,6,3,3,3,8,10,12][j])) throw new RangeError('Invalid theta');
}
export function localStates(i:number):Local[]{ const c=CAP[i],s:Local[]=[]; for(let b=0;b<=c;b++)s.push(['base',0,b]); for(const m of ['go','work','back'] as const)for(let d=m==='work'?0:1;d<=(m==='work'?0:2);d++)for(let b=1;b<=c;b++)s.push([m,d,b]); s.push(['strand',0,0]);return s; }
export function initialState(theta:Theta):State {validate(theta);return [['base',0,8],['base',0,10],['base',0,12]];}
export function owner(s:State,t:Theta):number {let o=-1;for(let i=0;i<3;i++)if(s[i][0]==='base'&&s[i][2]<t[i+6]&&(o<0||s[i][2]<s[o][2]))o=i;return o;}
function destination(m:Mode,d:number,b:number):Local {if(d===0&&(m==='go'||m==='back'))m=m==='go'?'work':'base';return b<=0&&m!=='base'?['strand',0,0]:[m,d,b];}
export function localOutcomes(i:number,s:Local,t:Theta,selected:boolean):LocalOutcome[]{
 const [m,d,b]=s;const one=(next:Local):LocalOutcome[]=>[{probability:1,next,production:0}];
 if(m==='base')return one(b>=t[i+6]?['go',2,b]:selected?['base',0,Math.min(CAP[i],b+2)]:s);
 if(m==='strand')return one(['base',0,0]);
 if(m==='work'){if(b<=t[i])return one(['back',2,b]);const next=destination(m,0,Math.max(0,b-t[i+3]));const p=Math.min(.9,PI[i]*t[i+3]);return [{probability:p,next,production:1},{probability:1-p,next,production:0}];}
 return [{probability:V[i],next:destination(m,d-1,b-1),production:0},{probability:(1-V[i])*.5,next:destination(m,d,b-1),production:0},{probability:(1-V[i])*.5,next:destination(m,d,b),production:0}];
}
export function successors(s:State,t:Theta):Outcome[]{validate(t);const o=owner(s,t),a=localOutcomes(0,s[0],t,o===0),b=localOutcomes(1,s[1],t,o===1),c=localOutcomes(2,s[2],t,o===2),out:Outcome[]=[];const strand=s.filter(x=>x[0]==='strand').length;for(const x of a)for(const y of b)for(const z of c)out.push({probability:x.probability*y.probability*z.probability,nextState:[x.next,y.next,z.next],rewards:{production:[x.production,y.production,z.production],strand}});return out;}
export function summarize(D:Triple,E_strand:number){const Q=D.reduce((a,b)=>a+b,0),shares=D.map(x=>Q?x/Q:0),bal=Q?shares.reduce((a,b)=>a+Math.abs(b-1/3),0):4/3,J=bal+.02*Math.max(0,12-Q);return {D,Q,shares,bal,E_strand,phi:E_strand<=.1,J,target_met:bal<=.05&&Q>=12&&E_strand<=.1,fitness:J+10*Math.max(0,E_strand-.1)};}
// Mulberry32: reproducible within this implementation; not NumPy PCG64.
export function rng(seed:number):()=>number {if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError('seed');let a=seed;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
function count(n:number,positive=false){if(!Number.isSafeInteger(n)||n<(positive?1:0))throw new RangeError('count');}
export function simulate(t:Theta,N:number,K=200,seed=0){validate(t);count(N,true);count(K);const random=rng(seed),D:[number,number,number]=[0,0,0];let E=0;for(let j=0;j<N;j++){let s=initialState(t);for(let k=0;k<K;k++){const o=owner(s,t);E+=s.filter(x=>x[0]==='strand').length;const next:Local[]=[];for(let i=0;i<3;i++){const branches=localOutcomes(i,s[i],t,o===i),u=random();let acc=0,chosen=branches[branches.length-1];for(const b of branches){acc+=b.probability;if(u<acc){chosen=b;break;}}next.push(chosen.next);D[i]+=chosen.production;}s=next as unknown as State;}}return summarize(D.map(x=>x/N) as unknown as Triple,E/N);}
// Forward probability propagation, independent of Python's tensor multiplication.
export function exact(t:Theta,K=200){validate(t);count(K);const ss=[0,1,2].map(localStates),ix=ss.map(s=>new Map(s.map((x,i)=>[x.join(','),i]))),n=ss.map(s=>s.length),size=n[0]*n[1]*n[2];const encode=(a:number,b:number,c:number)=>(a*n[1]+b)*n[2]+c;
 const rows=ss.map((s,i)=>s.map(x=>[false,true].map(o=>{const map=new Map<number,number>();let reward=0;for(const b of localOutcomes(i,x,t,o)){const j=ix[i].get(b.next.join(','))!;map.set(j,(map.get(j)||0)+b.probability);reward+=b.probability*b.production;}return {edges:[...map],reward};})));
 let dist=new Float64Array(size);dist[encode(8,10,12)]=1;const D:[number,number,number]=[0,0,0];let E=0,maxMassError=0;const seen=new Uint8Array(size);for(let k=0;k<K;k++){const next=new Float64Array(size);for(let id=0;id<size;id++){const p=dist[id];if(!p)continue;seen[id]=1;const c=id%n[2],b=Math.floor(id/n[2])%n[1],a=Math.floor(id/(n[1]*n[2])),s:State=[ss[0][a],ss[1][b],ss[2][c]],o=owner(s,t),r=[rows[0][a][+(o===0)],rows[1][b][+(o===1)],rows[2][c][+(o===2)]];for(let i=0;i<3;i++){D[i]+=p*r[i].reward;if(s[i][0]==='strand')E+=p;}for(const [aa,pa] of r[0].edges)for(const [bb,pb] of r[1].edges)for(const [cc,pc] of r[2].edges)next[encode(aa,bb,cc)]+=p*pa*pb*pc;}dist=next;maxMassError=Math.max(maxMassError,Math.abs(dist.reduce((a,b)=>a+b,0)-1));}for(let i=0;i<size;i++)if(dist[i])seen[i]=1;return {...summarize(D,E),states:size,visitedWithinHorizon:seen.reduce((a,b)=>a+b,0),maxMassError};}
