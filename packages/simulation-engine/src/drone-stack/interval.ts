// Exact rational interval comparisons. Input endpoints must be externally certified.
interface Rat {n:bigint;d:bigint}
function dec(s:string):Rat{if(s.length>128)throw Error('endpoint too long');const m=s.match(/^([+-]?)(\d+)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);if(!m)throw Error('invalid finite decimal endpoint');const frac=m[3]||'',exp=Number(m[4]||0)-frac.length;if(!Number.isSafeInteger(exp)||Math.abs(exp)>500)throw Error('endpoint exponent');let n=BigInt(m[2]+frac)*(m[1]==='-'?-1n:1n);return exp>=0?{n:n*10n**BigInt(exp),d:1n}:{n,d:10n**BigInt(-exp)};}
const add=(a:Rat,b:Rat):Rat=>({n:a.n*b.d+b.n*a.d,d:a.d*b.d});
const mul=(a:Rat,k:number):Rat=>({n:a.n*BigInt(k),d:a.d});
const neg=(a:Rat)=>mul(a,-1);
const diff=(a:Rat,b:Rat)=>add(a,neg(b));
export type Interval={lower:string;upper:string};
export function checkCertifiedIntervals(bounds:readonly Interval[],M:number){if(bounds.length!==4||!Number.isSafeInteger(M)||M<1)throw Error('invalid input');const b=bounds.map(({lower,upper})=>{const l=dec(lower),u=dec(upper);if(diff(u,l).n<0n)throw Error('inverted bounds');return [l,u] as const;});
 // Margins >=0: Q-4M, M-30S, 43Q-120D_c, 120D_c-37Q.
 const constraints:[number[],number][]=[[[1,1,1,0],-4*M],[[0,0,0,-30],M]];
 for(let c=0;c<3;c++){const a=[43,43,43,0],z=[-37,-37,-37,0];a[c]-=120;z[c]+=120;constraints.push([a,0],[z,0]);}
 const decisions=constraints.map(([a,k])=>{let lo:Rat={n:BigInt(k),d:1n},hi=lo;for(let i=0;i<4;i++){lo=add(lo,mul(b[i][a[i]>=0?0:1],a[i]));hi=add(hi,mul(b[i][a[i]>=0?1:0],a[i]));}return hi.n<0n?'FALSE':lo.n>=0n?'TRUE':'UNKNOWN';});
 return {status:decisions.includes('FALSE')?'FALSE':decisions.every(x=>x==='TRUE')?'TRUE':'UNKNOWN',constraints:decisions};}
export function checkUniformDecimalError(values:readonly number[],error:number,M:number){if(values.length!==4||values.some(x=>!Number.isFinite(x))||!Number.isFinite(error)||error<0)throw Error('invalid values');const e=dec(String(error));const bounds=values.map(x=>{const v=dec(String(x));return [diff(v,e),add(v,e)] as const;});const constraints:[number[],number][]=[[[1,1,1,0],-4*M],[[0,0,0,-30],M]];for(let c=0;c<3;c++){const a=[43,43,43,0],z=[-37,-37,-37,0];a[c]-=120;z[c]+=120;constraints.push([a,0],[z,0]);}const decisions=constraints.map(([a,k])=>{let lo:Rat={n:BigInt(k),d:1n},hi=lo;for(let i=0;i<4;i++){lo=add(lo,mul(bounds[i][a[i]>=0?0:1],a[i]));hi=add(hi,mul(bounds[i][a[i]>=0?1:0],a[i]));}return hi.n<0n?'FALSE':lo.n>=0n?'TRUE':'UNKNOWN';});return {status:decisions.includes('FALSE')?'FALSE':decisions.every(x=>x==='TRUE')?'TRUE':'UNKNOWN',constraints:decisions};}
