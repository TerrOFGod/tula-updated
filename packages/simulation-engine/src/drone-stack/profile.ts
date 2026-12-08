import { compactSpec, projectCompact, simulateCompact, searchCompact, compileCompact, planCapacity } from './adapter';
import { fromCompactSpec, CompactSpec } from './stack';
import { capacityPlan, energyBound } from './structural';
import { traceCompact } from './trace';

const actions = ['project', 'trace', 'simulate', 'search', 'plan', 'export', 'verify', 'structural'] as const;
export type Action = typeof actions[number];
export type Request = {action:Action;spec:CompactSpec;seed?:number;runs?:number;budget?:number;encoding?:'individual'|'counter'};

/** Canonicalize the authoritative specification; do not pass arbitrary request fields to workers. */
export function validateRequest(raw:unknown):Request {
  if(!raw || typeof raw!=='object') throw new Error('Expected request');
  const r=raw as Request;
  if(!actions.includes(r.action)) throw new Error('Unsupported action');
  if(!r.spec || !Array.isArray(r.spec.stacks)||r.spec.stacks.length!==3 ||
    r.spec.stacks.some(s=>!s||!Number.isInteger(s.count)||s.count<1||s.count>5)) {
    throw new Error('Count must be 1..5 per class');
  }
  const c=fromCompactSpec(r.spec);
  if(c.policy!=='P0' && ['search','structural','export','verify'].includes(r.action))throw new Error('P0 only for search and PRISM');
  if(r.encoding!==undefined&&!['individual','counter'].includes(r.encoding))throw new Error('Unknown encoding');
  const integer=(x:number|undefined,min:number,max:number)=>x===undefined||Number.isSafeInteger(x)&&x>=min&&x<=max;
  if(!integer(r.seed,0,4294967295)||!integer(r.runs,2,2000)||!integer(r.budget,5,200))throw new Error('Invalid seed/runs/budget');
  if(['search','structural'].includes(r.action)&&(r.runs??64)>150)throw new Error('Search limit: runs <=150');
  return {action:r.action,spec:compactSpec(c),seed:r.seed,runs:r.runs,budget:r.budget,encoding:r.encoding};
}
export function executeProfile(raw:unknown){
  const r=validateRequest(raw),s=r.spec,c=fromCompactSpec(s),seed=r.seed??0;
  const equal=c.counts.every(n=>n===c.counts[0]);
  switch(r.action){
    case 'project': return projectCompact(s);
    case 'trace': return traceCompact(s,seed);
    case 'simulate': return {...simulateCompact(s,r.runs??1000,seed),status:'ESTIMATE'};
    case 'search': return searchCompact(s,seed,r.budget??100,r.runs??64);
    case 'plan': return {
      status:'NECESSARY_CONDITIONS',dynamic:planCapacity(s),
      energy:equal?energyBound(c.counts[0],c.slots):null,
      dsBnd03:equal&&c.counts[0]===2&&c.slots===1&&c.policy==='P0'?
        {status:'HISTORICAL_STATISTICAL_EXCLUSION',globalErrorBound:'1/158380',note:'Conditional on independent sampling; not a deductive certificate or a new run.'}:null,
    };
    case 'export': return {...compileCompact(s,r.encoding??'counter'),status:'EXPORTED'};
    case 'structural': {
      const lower=equal?capacityPlan(c.counts[0]).lower:1;
      const upper=c.counts.reduce((a,b)=>a+b,0), attempts=[];
      for(let h=lower;h<=upper;h++){
        const spec=compactSpec({...c,slots:h});
        const result=searchCompact(spec,(seed+h)>>>0,r.budget??100,r.runs??64);
        attempts.push({h,result});
        if(result.search.best.merit<=1)return {status:'CANDIDATE',lower,attempts,candidate:result.candidate,note:'Search estimates only; earlier failed searches do not prove infeasibility.'};
      }
      return {status:'UNKNOWN',lower,attempts,note:'No candidate found within budget.'};
    }
    default: throw new Error('Verification requires external PRISM');
  }
}
