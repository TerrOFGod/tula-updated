import fs from 'fs';
import { SimulationService } from './packages/backend/dist/modules/simulation/application/simulation.service.js';

const graph = JSON.parse(fs.readFileSync('tula-graph-2026-07-17-fixed.json', 'utf8'));
const service = new SimulationService();

let nodes = graph.nodes;
const edges = graph.edges;
let pendingTasks = [];

console.log('--- STARTING SIMULATION (40 STEPS) ---');

for (let step = 1; step <= 40; step++) {
  const result = service.step(nodes, edges, 'micro', 1, pendingTasks);
  
  // Apply patches
  if (result.statePatches) {
    result.statePatches.forEach(patch => {
      const node = nodes.find(n => n.id === patch.nodeId);
      if (node && node.data) {
        Object.assign(node.data, patch.data);
      }
    });
  }
  
  pendingTasks = result.pendingTasks || [];
  
  // Print state of SIG_ACQUIRE_A and trees in this step
  const sigAcqA = nodes.find(n => n.data.name === 'SIG_ACQUIRE_A');
  const sigRelB = nodes.find(n => n.data.name === 'SIG_RELEASE_B');
  const sigRelA = nodes.find(n => n.data.name === 'SIG_RELEASE_A');
  const poolA = nodes.find(n => n.data.name === 'A_HOLDING_POOL');
  const resPool = nodes.find(n => n.data.name === 'RESOURCE_POOL');
  const gateB = nodes.find(n => n.data.name === 'DECIDE_REL_B');
  const trialsPool = nodes.find(n => n.data.name === 'TRIALS_POOL');
  
  console.log(`\n[Step ${step}] Pending: ${pendingTasks.length}`);
  console.log(`  States -> SIG_ACQUIRE_A: ${sigAcqA?.data?.value}, SIG_RELEASE_B: ${sigRelB?.data?.value}, SIG_RELEASE_A: ${sigRelA?.data?.value}`);
  console.log(`            A_HOLDING_POOL: ${poolA?.data?.value}, RESOURCE_POOL: ${resPool?.data?.value}, TRIALS_POOL: ${trialsPool?.data?.value}`);
  
  if (result.trees.length > 0) {
    console.log(`  Transfers:`);
    result.trees.forEach(t => {
      const sn = nodes.find(n => n.id === t.sourceId);
      const tn = nodes.find(n => n.id === t.targetId);
      console.log(`    ${sn?.data?.name} -> ${tn?.data?.name} (amt: ${t.amount})`);
    });
  }
  
  if (sigAcqA?.data?.value >= 4) {
    console.log('!!! FOUND DUPLICATION !!!');
  }
}
