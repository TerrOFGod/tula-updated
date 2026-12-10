/** Opt-in finite-state synchronous graph semantics for existing Pool/Gate nodes.
 * No reference to DroneStack: rules and port wiring are supplied by JSON.
 * Not the legacy resource-transfer semantics. No evaluation of JS expressions.
 */
export interface GraphNode {id:string; type:string; data:Record<string,unknown>}
export interface GraphEdge {id:string; source:string; target:string; data:Record<string,unknown>}
export type Values = Record<string,number>;
type Branch = {weight:number; next:number[]; increments:number[]};
type Row = {state:number[]; rank:number[]|null; denied:Branch[]; granted:Branch[]};
type Gate = {id:string; order:number; inputs:string[]; outputs:string[]; accum:string[]; rows:Map<string,Row>};
export type Plan={before:Values; after:Values; selected:string[]; outcomes:{gate:string;branch:number;increments:number[]}[]; time:number};
const VERSION='atomic-table/1';
const fail=(s:string):never=>{throw new Error('Atomic graph: '+s)};
function integer(x:unknown, min=0,max=Number.MAX_SAFE_INTEGER):number {if(typeof x!=='number'||!Number.isSafeInteger(x)||x<min||x>max)fail('invalid integer '+String(x));return x as number;}
function record(x:unknown):Record<string,unknown>{if(!x||typeof x!=='object'||Array.isArray(x))fail('object expected');return x as Record<string,unknown>;}
function array(x:unknown):unknown[]{if(!Array.isArray(x))fail('array expected');return x as unknown[];}
function vec(x:unknown,len:number):number[]{const a=array(x);if(a.length!==len)fail('vector length');return a.map(v=>integer(v));}
function key(a:number[]):string{return a.join(',');}
function lex(a:number[],b:number[]):number {for(let i=0;i<Math.min(a.length,b.length);i++){if(a[i]!==b[i])return a[i]-b[i];}return a.length-b.length;}
function type(n:GraphNode):string{return String(n.type||n.data.struct).replace(/Node$/i,'').toLowerCase();}
export function hasAtomicGraph(nodes:{data?:Record<string,unknown>}[],edges:{data?:Record<string,unknown>}[]=[]):boolean{return nodes.some(n=>n.data?.atomicVersion!==undefined||n.data?.atomicGate!==undefined||n.data?.atomicRole!==undefined)||edges.some(e=>e.data?.atomicPort!==undefined);}
export class AtomicGraph {
 readonly initial:Values; readonly current:Values; readonly gates:Gate[]; readonly clock:string; readonly capacity:string; readonly horizon:number; readonly denominator:number;
 private bounds=new Map<string,[number,number]>();
 private totals:{pool:string; sources:string[]}[]=[];
 constructor(nodes:GraphNode[],edges:GraphEdge[]){
  if(nodes.length>300||edges.length>3000)fail('graph too large');
  const ns=new Map(nodes.map(n=>[n.id,n]));if(ns.size!==nodes.length||new Set(edges.map(e=>e.id)).size!==edges.length)fail('duplicate IDs');
  if(nodes.some(n=>!['pool','gate'].includes(type(n))))fail('only Pool and Gate in this profile');
  const controls=nodes.filter(n=>n.data.atomicVersion!==undefined);if(controls.length!==1||controls[0].data.atomicVersion!==VERSION||type(controls[0])!=='pool')fail('one versioned clock Pool required');
  this.clock=controls[0].id;this.horizon=integer(controls[0].data.horizon,1,100000);this.denominator=integer(controls[0].data.denominator,1,1000000);
  const cap=nodes.filter(n=>n.data.atomicRole==='capacity');if(cap.length!==1||type(cap[0])!=='pool')fail('one capacity Pool required');this.capacity=cap[0].id;
  const init:Values=Object.create(null),cur:Values=Object.create(null);
  for(const n of nodes.filter(n=>type(n)==='pool')){
   const range=vec(n.data.range,2);if(range[0]>range[1])fail('range order');this.bounds.set(n.id,[range[0],range[1]]);
   init[n.id]=integer(n.data.initialValue,range[0],range[1]);cur[n.id]=integer(n.data.value??n.data.initialValue,range[0],range[1]);
  }
  this.initial=Object.freeze(init);this.current=Object.freeze(cur);
  for(const e of edges){if(!ns.has(e.source)||!ns.has(e.target))fail('dangling edge');const port=record(e.data.atomicPort);if(!['read','write','add','capacity','clock','total'].includes(String(port.kind)))fail('unknown port');}
  const consumed=new Set<string>();
  const ports=(gate:string,kind:string,incoming:boolean):string[]=>{
   const es=edges.filter(e=>(incoming?e.target:e.source)===gate&&record(e.data.atomicPort).kind===kind);
   es.sort((a,b)=>integer(record(a.data.atomicPort).index)-integer(record(b.data.atomicPort).index));
   return es.map((e,i)=>{if(integer(record(e.data.atomicPort).index)!==i)fail('port indices');const id=incoming?e.source:e.target;if(!this.bounds.has(id))fail('port must connect Pool');consumed.add(e.id);return id;});
  };
  const writes=new Set<string>([this.clock,this.capacity]);
  this.gates=nodes.filter(n=>type(n)==='gate').map(n=>{
   const cfg=record(n.data.atomicGate),order=integer(cfg.order,0,299);
   const inputs=ports(n.id,'read',true),outputs=ports(n.id,'write',false),accum=ports(n.id,'add',false);
   if(!inputs.length||inputs.length!==outputs.length||inputs.some((id,i)=>id!==outputs[i]))fail('state read/write banks must map to same Pool ports');
   if(ports(n.id,'capacity',true).join()!==this.capacity||ports(n.id,'clock',true).join()!==this.clock)fail('missing shared control ports');
   for(const id of [...outputs,...accum]){if(writes.has(id))fail('multiple writers');writes.add(id);}
   const rows=new Map<string,Row>();
   const raw=array(cfg.rows);if(raw.length>1000)fail('row limit');
   const readBranches=(value:unknown):Branch[]=>{const a=array(value);if(!a.length||a.length>100)fail('branch count');let mass=0;const bs=a.map(x=>{const b=record(x),weight=integer(b.weight,1,this.denominator);mass+=weight;const next=vec(b.next,outputs.length),increments=vec(b.increments,accum.length);next.forEach((v,i)=>this.checkValue(outputs[i],v));return {weight,next,increments};});if(mass!==this.denominator)fail('probabilities must sum to denominator');return bs;};
   for(const item of raw){const r=record(item),state=vec(r.state,inputs.length);state.forEach((v,i)=>this.checkValue(inputs[i],v));const k=key(state);if(rows.has(k))fail('duplicate row');const rank=r.rank===null?null:array(r.rank).map(v=>integer(v));if(rank!==null&&rank.length===0)fail('empty priority');rows.set(k,{state,rank,denied:readBranches(r.denied),granted:readBranches(r.granted)});}
   for(const r of rows.values())for(const b of [...r.denied,...r.granted])if(!rows.has(key(b.next)))fail('target state outside table');
   if(!rows.has(key(inputs.map(id=>init[id])))||!rows.has(key(inputs.map(id=>cur[id]))))fail('initial/current state outside table');
   return {id:n.id,order,inputs,outputs,accum,rows};
  }).sort((a,b)=>a.order-b.order);
  if(!this.gates.length||new Set(this.gates.map(g=>g.order)).size!==this.gates.length)fail('gate order');
  for(const n of nodes.filter(n=>n.data.atomicRole==='total')){
   if(type(n)!=='pool'||writes.has(n.id))fail('invalid total');writes.add(n.id);
   const es=edges.filter(e=>e.target===n.id&&record(e.data.atomicPort).kind==='total');const sources=es.map(e=>{consumed.add(e.id);if(!this.gates.some(g=>g.accum.includes(e.source)))fail('total source must be accumulator');return e.source;});if(!sources.length||new Set(sources).size!==sources.length)fail('total inputs');this.totals.push({pool:n.id,sources});
   if(init[n.id]!==sources.reduce((s,id)=>s+init[id],0)||cur[n.id]!==sources.reduce((s,id)=>s+cur[id],0))fail('inconsistent total');
  }
  if(consumed.size!==edges.length||writes.size!==this.bounds.size)fail('uninterpreted edge or Pool');
  if(init[this.clock]!==0||cur[this.clock]>this.horizon)fail('clock');
  integer(init[this.capacity],1,this.gates.length);integer(cur[this.capacity],1,this.gates.length);
 }
 private checkValue(id:string,v:unknown):number {const b=this.bounds.get(id);if(!b)fail('unknown Pool '+id);return integer(v,b![0],b![1]);}
 /** Phase A: read immutable snapshot, resolve row and global allocation. */
 prepare(values:Values){
  const snapshot:Values=Object.create(null);for(const id of this.bounds.keys())snapshot[id]=this.checkValue(id,values[id]);
  if(Object.keys(values).length!==this.bounds.size)fail('unexpected value key');
  for(const t of this.totals)if(snapshot[t.pool]!==t.sources.reduce((s,id)=>s+snapshot[id],0))fail('inconsistent total');
  integer(snapshot[this.clock],0,this.horizon);const capacity=integer(snapshot[this.capacity],1,this.gates.length);
  const rows=this.gates.map(g=>{const r=g.rows.get(key(g.inputs.map(id=>snapshot[id])));if(!r)fail('state outside table '+g.id);return r!;});
  const eligible=this.gates.map((g,i)=>({i,order:g.order,rank:rows[i].rank})).filter(x=>x.rank!==null).sort((a,b)=>lex(a.rank!,b.rank!)||a.order-b.order);
  const selected=eligible.slice(0,capacity).map(x=>x.i), chosen=new Set(selected);
  return {snapshot:Object.freeze(snapshot),selected,branches:rows.map((r,i)=>chosen.has(i)?r.granted:r.denied)};
 }
 /** Phase B: compute new bank without modifying current values. */
 plan(values:Values,random:()=>number=Math.random):Plan{
  const p=this.prepare(values);if(p.snapshot[this.clock]>=this.horizon)fail('horizon reached; reset required');
  const next:Values={...p.snapshot};const outcomes=p.branches.map((bs,i)=>{
   const u=random();if(!Number.isFinite(u)||u<0||u>=1)fail('random draw outside [0,1)');let mass=0,branch=bs.length-1;
   for(let j=0;j<bs.length;j++){mass+=bs[j].weight;if(u<mass/this.denominator){branch=j;break;}}
   const b=bs[branch],g=this.gates[i];g.outputs.forEach((id,j)=>next[id]=this.checkValue(id,b.next[j]));g.accum.forEach((id,j)=>next[id]=this.checkValue(id,p.snapshot[id]+b.increments[j]));return {gate:g.id,branch,increments:[...b.increments]};
  });
  next[this.clock]=this.checkValue(this.clock,p.snapshot[this.clock]+1);
  for(const t of this.totals)next[t.pool]=this.checkValue(t.pool,t.sources.reduce((s,id)=>s+next[id],0));
  return {before:p.snapshot,after:next,selected:p.selected.map(i=>this.gates[i].id),outcomes,time:next[this.clock]};
 }
 /** UI/API receives one complete patch batch, never an intermediate bank. */
 patches(values:Values){return Object.entries(values).map(([nodeId,value])=>({nodeId,data:{value,label:String(value),visualValue:undefined}}));}
}
export function atomicGraphStep(nodes:GraphNode[],edges:GraphEdge[],random:()=>number=Math.random){
 const graph=new AtomicGraph(nodes,edges),p=graph.current[graph.clock]>=graph.horizon?null:graph.plan(graph.current,random);
 const time=p?.time??graph.current[graph.clock];
 return {trees:[],groups:[],processedTrees:0,pendingTasks:[],statePatches:p?graph.patches(p.after):[],events:[],missedEdges:[],resolvedEdgeValues:{},time,atomic:true,horizonReached:time>=graph.horizon};
}
export function atomicGraphRun(nodes:GraphNode[],edges:GraphEdge[],steps:number,random:()=>number=Math.random){
 const graph=new AtomicGraph(nodes,edges);integer(steps,1,100000);let current=graph.current;const pools=nodes.filter(n=>type(n)==='pool');const names=pools.map(n=>String(n.data.name||n.id));if(new Set(['step',...names]).size!==names.length+1)fail('pool names must be unique for run');const data:Record<string,number>[]=[];
 for(let i=0;i<=steps;i++){const row:Record<string,number>={step:current[graph.clock]};for(const n of pools)row[String(n.data.name||n.id)]=current[n.id];data.push(row);if(i===steps||current[graph.clock]>=graph.horizon)break;current=graph.plan(current,random).after;}return {data};
}
