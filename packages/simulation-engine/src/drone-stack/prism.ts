import {CAP,PI,V,localStates,localOutcomes,Local} from './model';
import {Config,check,agents} from './stack';
export type Encoding='individual'|'counter';
export interface ExportBundle {model:string;properties:string;queries:string[];manifest:{encoding:Encoding;config:Config;horizon:number;rewardSemantics:string;stateMap:Local[][];modules:number;branches:number;variables:number;structuralStates:string}}
const sum=(x:string[])=>x.length?'('+x.join(' + ')+')':'0';
const ite=(c:string,a:string|number,b:string|number)=>`(${c} ? ${a} : ${b})`;
const eq=(a:string,b:string|number)=>`(${a} = ${b})`;
const and=(a:string,b:string)=>`(${a} & ${b})`;
const or=(a:string,b:string)=>`(${a} | ${b})`;
function binom(n:number,k:number){let a=1n;for(let j=1;j<=k;j++)a=a*BigInt(n-j+1)/BigInt(j);return a;}
export function structuralCount(c:Config,encoding:Encoding){check(c);return c.counts.reduce((a,n,i)=>a*(encoding==='counter'?binom(6*CAP[i]+1+n,n):BigInt(6*CAP[i]+2)**BigInt(n)),1n).toString();}
// Counter encoding is sorted slots: a bijection with occupancy count vectors.
// All modules synchronise on [tick]. One command per module, always enabled.
// Three latent movement branches per slot. In nonmovement states the same next
// state is produced by all three; production reward is conditional expectation.
export function exportPrism(c:Config,encoding:Encoding='individual',K=200):ExportBundle{
 check(c);if(c.policy!=='P0')throw Error('UNSUPPORTED_POLICY: PRISM export supports only P0');
 if(encoding!=='individual'&&encoding!=='counter')throw Error('UNSUPPORTED_ENCODING');
 if(!Number.isSafeInteger(K)||K<1)throw RangeError('horizon');
 if(c.counts.some(n=>n>5))throw RangeError('EXPORT_LIMIT: at most five agents per class');
 const aa=agents(c),ss=[0,1,2].map(localStates),f:string[]=[],mods:string[]=[],rew:string[]=[],queries:string[]=[];
 const add=(name:string,expr:string)=>{f.push(`formula ${name} = ${expr};`);return name;};
 const sn=aa.map(a=>`s_${a.c+1}_${a.j}`),bs=aa.map((a,i)=>`b_${i}`),en=aa.map((a,i)=>`e_${i}`),own=aa.map((a,i)=>`o_${i}`);
 // The source's local enumeration is base b=0..C, then five blocks of C states, then strand.
 aa.forEach((a,i)=>{const C=CAP[a.c],s=sn[i];let b='0';for(let k=5;k>=1;k--)b=ite(`${s} <= ${(k+1)*C}`,`${s}-${k*C}`,b);b=ite(`${s} <= ${C}`,s,b);add(bs[i],b);add(en[i],and(`${s} <= ${C}`,`${bs[i]} < ${c.theta[a.c+6]}`));});
 aa.forEach((a,i)=>{const lower=aa.flatMap((_,j)=>j===i?[]:[ite(and(en[j],j<i?`${bs[j]} <= ${bs[i]}`:`${bs[j]} < ${bs[i]}`),1,0)]);add(own[i],and(en[i],`${sum(lower)} < ${c.slots}`));});
 const next:string[][]=[],work:string[]=[],strand:string[]=[],charge:string[]=[],wait:string[]=[];
 aa.forEach((a,i)=>{const C=CAP[a.c],s=sn[i],b=bs[i],z=6*C+1,r=c.theta[a.c],w=c.theta[a.c+3],dep=c.theta[a.c+6];
   work[i]=add(`work_${i}`,and(and(`${s} > ${3*C}`,`${s} <= ${4*C}`),`${b} > ${r}`));
   strand[i]=add(`strand_${i}`,eq(s,z));charge[i]=own[i];wait[i]=add(`wait_${i}`,and(en[i],`!${own[i]}`));
   const base=ite(`${b} >= ${dep}`,`${2*C}+${b}`,ite(own[i],`min(${C},${b}+2)`,s));
   const working=ite(`${b} <= ${r}`,`${5*C}+${b}`,ite(`${b} <= ${w}`,z,`${3*C}+${b}-${w}`));
   const success=ite(`${s} <= ${2*C}`,ite(`${b} = 1`,z,`${3*C}+${b}-1`),ite(`${s} <= ${3*C}`,ite(`${b} = 1`,z,`${C}+${b}-1`),ite(`${s} <= ${5*C}`,`${b}-1`,ite(`${b} = 1`,z,`${4*C}+${b}-1`))));
   const mv=[success,ite(`${b}=1`,z,`${s}-1`),s];
   next[i]=mv.map((x,j)=>add(`next_${i}_${j}`,ite(`${s}<=${C}`,base,ite(eq(s,z),0,ite(and(`${s}>${3*C}`,`${s}<=${4*C}`),working,x)))));
 });
 let branches=0;
 const groups=encoding==='individual'?aa.map((_,i)=>[i]):[0,1,2].map(k=>aa.flatMap((a,i)=>a.c===k?[i]:[]));
 groups.forEach((g,gi)=>{const k=aa[g[0]].c,C=CAP[k],p=Math.round(200*V[k]),nums=[p,(200-p)/2,(200-p)/2];const lines:string[]=[];const vars=g.map(i=>`${sn[i]} : [0..${6*C+1}] init ${C};`);const n=g.length;
  for(let code=0;code<3**n;code++){let q=code,pnum=1;const expr=g.map(i=>{const z=q%3;q=Math.floor(q/3);pnum*=nums[z];return next[i][z];});
   // A fixed sorting network (insertion network), no extra transitions or state.
   if(encoding==='counter')for(let a=1;a<n;a++)for(let b=a;b>0;b--){const x=expr[b-1],y=expr[b];expr[b-1]=add(`lo_${gi}_${code}_${a}_${b}`,`min(${x},${y})`);expr[b]=add(`hi_${gi}_${code}_${a}_${b}`,`max(${x},${y})`);}
   const update=g.map((i,j)=>`(${sn[i]}'=${expr[j]})`).join(' & ');lines.push(`(${pnum}.0/${200**n}.0): ${update}`);branches++;
  }
  mods.push(`module grp_${gi}\n  ${vars.join('\n  ')}\n  [tick] true ->\n    ${lines.join(' +\n    ')};\nendmodule`);
 });
 const addReward=(name:string,terms:string[])=>{rew.push(`rewards "${name}"\n  [tick] true : ${sum(terms)};\nendrewards`);queries.push(`R{"${name}"}=? [ C<=${K} ]`);};
 const production=aa.map((a,i)=>ite(work[i],`(${Math.round(200*PI[a.c]*c.theta[a.c+3])}/200)`,0));
 for(let c1=0;c1<3;c1++)addReward(`production_${c1+1}`,production.filter((_,i)=>aa[i].c===c1));
 addReward('strand',strand.map(x=>ite(x,1,0)));addReward('charge',charge.map(x=>ite(x,1,0)));addReward('wait',wait.map(x=>ite(x,1,0)));
 if(encoding==='individual')aa.forEach((a,i)=>{addReward(`production_${a.id}`, [production[i]]);addReward(`strand_${a.id}`,[ite(strand[i],1,0)]);addReward(`charge_${a.id}`,[ite(charge[i],1,0)]);addReward(`wait_${a.id}`,[ite(wait[i],1,0)]);});
 const model=['dtmc',`// DroneStack v0.5 | ${encoding} | P0 | one [tick] = one logical step`, '// Conditional expected production rewards; not the distribution of realised production.',...f,...mods,...rew].join('\n\n')+'\n';
 return {model,properties:queries.join('\n')+'\n',queries,manifest:{encoding,config:c,horizon:K,rewardSemantics:'conditional-expectation',stateMap:ss,modules:groups.length,branches,variables:aa.length,structuralStates:structuralCount(c,encoding)}};
}
// Explicit quotient for independent checks and clients that need occupancy vectors.
export function canonical(c:Config,state:readonly number[]){let k=0;return c.counts.flatMap(n=>{const a=state.slice(k,k+n).sort((x,y)=>x-y);k+=n;return a;});}
export function occupancy(c:Config,state:readonly number[]){let k=0;return c.counts.map((n,i)=>{const a=Array(6*CAP[i]+2).fill(0);for(const s of state.slice(k,k+n))a[s]++;k+=n;return a;});}
