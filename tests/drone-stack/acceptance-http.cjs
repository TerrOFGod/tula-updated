// Run against the REAL deployed NestJS backend with PRISM installed.
// Required: TULA_JWT (valid user token); optional TULA_BACKEND_URL.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url=(process.env.TULA_BACKEND_URL||'http://localhost:3001').replace(/\/$/,'')+'/drone-stack';
const token=process.env.TULA_JWT;if(!token)throw Error('Set TULA_JWT in your local shell (do not put it in the report)');
const {DroneStack}=require('../../packages/simulation-engine/dist/index.js');
const out=process.env.TULA_ACCEPTANCE_REPORT||'drone-stack-http-report.json';
const spec=DroneStack.compactSpec({counts:[1,1,1],slots:1,theta:[4,5,6,3,1,1,8,10,9],policy:'P0'});
const results=[];async function call(action,config=spec,extra={}){const request={action,spec:config,...extra};const res=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(150000)});const data=await res.json();results.push({request,http:res.status,data});assert.ok(res.ok,JSON.stringify(data));return data;}
(async()=>{try{
 const denied=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'project',spec})});assert.equal(denied.status,401);results.push({unauthenticated:denied.status});
 for(const n of [1,2,3,5]){const config=DroneStack.compactSpec({counts:[n,n,n],slots:n,theta:[4,5,6,3,1,1,8,10,9],policy:'P0'});const p=await call('project',config);assert.equal(p.nodes.length,5);assert.equal(p.edges.length,6);const r=await call('simulate',config,{runs:10,seed:123});assert.equal(r.status,'ESTIMATE');assert.equal(r.individual.length,3*n);assert.equal(r.classes.length,3);const trace=await call('trace',config,{seed:123});assert.deepEqual([...trace.totals.D,trace.totals.S],r.sessions[0].slice(0,4));}
 const search=await call('search',spec,{budget:5,runs:2,seed:7});assert.equal(search.status,'CANDIDATE');assert.ok(search.candidate);const structural=await call('structural',spec,{budget:5,runs:2,seed:8});assert.ok(['CANDIDATE','UNKNOWN'].includes(structural.status));
 const expected=[4.797492390,5.314962026,5.031925941,0.067952184];
 for(const encoding of ['individual','counter']){
  const exportResult=await call('export',spec,{encoding});assert.equal(exportResult.status,'EXPORTED');
  const r=await call('verify',spec,{encoding});assert.equal(r.status,'VALUE',r.reason||'Actual PRISM did not return quantitative results');assert.equal(r.started,true);assert.equal(r.code,0);assert.ok(r.solverVersion&&!r.solverVersion.includes('TEST_FIXTURE'));assert.equal(r.contractStatus,'UNKNOWN');
  r.results.slice(0,4).forEach((v,i)=>assert.ok(Math.abs(v.value-expected[i])<1e-5,`Numerical parity mismatch: ${encoding} ${i}`));
 }
 console.log('REAL HTTP + PRISM numerical acceptance PASSED; no certified interval was inferred.');
}catch(e){console.error(e);process.exitCode=1;}finally{fs.writeFileSync(out,JSON.stringify({base:url,results,passed:!process.exitCode},null,2));}})();
