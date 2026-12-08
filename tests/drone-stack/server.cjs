const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
// The fake CLI below tests process handling/parsing only. Its outputs are not PRISM observations.
const dir = process.argv[2], core = process.argv[3];
if (!dir || !core) throw Error('Arguments: compiled backend drone-stack directory, compiled core directory');
const {verifyDroneStack} = require(path.join(dir, 'prism-runner.js'));
const {runDroneProfile} = require(path.join(dir, 'profile-runner.js'));
const {compactSpec} = require(path.join(core, 'adapter.js'));
const {executeProfile} = require(path.join(core, 'profile.js'));
const spec = compactSpec({counts:[1,1,1],theta:[4,5,6,3,1,1,8,10,9],slots:1,policy:'P0'});
const req={action:'verify',spec,encoding:'counter'};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tula-prism-fixture-'));
const fixture=path.join(tmp,'fixture');
fs.writeFileSync(fixture,`#!${process.execPath}\nconst fs=require('node:fs');\nif(!fs.existsSync('model.pm')||!fs.existsSync('model.props'))process.exit(9);\nconst mode=process.env.TULA_TEST_FIXTURE;\nif(mode==='timeout'){setTimeout(()=>{},60000);return;}\nif(mode==='nonzero'){console.error('fixture failure');process.exit(7);}\nif(mode==='error'){console.log('Error: fixture');return;}\nif(mode==='missing'){console.log('no result');return;}\nif(mode==='bool'){console.log('Result: true');return;}\nconst values=mode==='violation'?[2,4,8,5,100,100]:mode==='negative'?[-1,5,5,0,100,100]:[5,5,5,0.03,100,100];\nconsole.log('PRISM version TEST_FIXTURE_NOT_REAL');\nfor(const x of values)console.log('Result: '+x);\n`);
fs.chmodSync(fixture,0o755);
const oldBin=process.env.PRISM_BIN,oldCase=process.env.TULA_TEST_FIXTURE;
let tests=0;
async function test(name,f){await f();tests++;console.log('PASS',name);}
(async()=>{try{
  await test('worker simulation equals same-profile synchronous reference',async()=>{const r={action:'simulate',spec,runs:3,seed:77};assert.deepEqual(await runDroneProfile(r),executeProfile(r));});
  await test('worker structural search preserves candidate semantics',async()=>{const r={action:'structural',spec,runs:2,budget:5,seed:42};assert.deepEqual(await runDroneProfile(r),executeProfile(r));});
  await test('worker timeout returns UNKNOWN',async()=>{const r=await runDroneProfile({action:'simulate',spec,runs:2000,seed:0},1);assert.equal(r.status,'UNKNOWN');});
  process.env.PRISM_BIN=path.join(tmp,'no-such-executable');
  await test('missing executable is ERROR, never verification success',async()=>{const r=await verifyDroneStack(req);assert.equal(r.status,'ERROR');assert.equal(r.code,'ENOENT');assert.equal(r.started,false);});
  process.env.PRISM_BIN=fixture;
  for(const [mode,expected] of [['pass','VALUE'],['violation','VALUE'],['negative','ERROR'],['missing','UNKNOWN'],['bool','UNKNOWN'],['error','ERROR'],['nonzero','ERROR'],['timeout','UNKNOWN']]){
    await test(`CLI fixture ${mode} => ${expected}`,async()=>{process.env.TULA_TEST_FIXTURE=mode;const r=await verifyDroneStack(req,mode==='timeout'?100:5000);assert.equal(r.status,expected);if(expected==='VALUE'){assert.equal(r.contractStatus,'UNKNOWN');assert.equal(r.metrics.pointPass,mode==='pass');assert.equal(r.solverVersion,'TEST_FIXTURE_NOT_REAL');}if(mode==='timeout')assert.equal(r.limit,'time');});
  }
  await test('concurrent solver call does not launch second process',async()=>{process.env.TULA_TEST_FIXTURE='timeout';const first=verifyDroneStack(req,100);const second=await verifyDroneStack(req,100);assert.equal(second.status,'UNKNOWN');assert.equal(second.reason,'PRISM busy');await first;});
  console.log(`${tests} server-runner tests passed (not NestJS HTTP, not actual PRISM)`);
}finally{if(oldBin===undefined)delete process.env.PRISM_BIN;else process.env.PRISM_BIN=oldBin;if(oldCase===undefined)delete process.env.TULA_TEST_FIXTURE;else process.env.TULA_TEST_FIXTURE=oldCase;fs.rmSync(tmp,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
