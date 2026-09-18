const fs = require('fs');
const { SimulationService } = require('./packages/backend/dist/modules/simulation/application/simulation.service.js');
const graph = JSON.parse(fs.readFileSync('./video.json', 'utf8'));

const nodes = [...graph.nodes.map(n => ({...n, data: {...n.data}}))];
const edges = [...graph.edges];

const resPool = nodes.find(n => n.id === 'r-pjcimUJICD1Rvq6jnxl');
resPool.data.value = 10;
resPool.data.initialValue = 10;

// Set SIG_ACQUIRE_B to 1
const sigB = nodes.find(n => n.id === 'yE1_G45F-5Y14Fp3aX-0j'); // Wait, is this the right ID? Let me check
if (sigB) { sigB.data.value = 1; sigB.data.initialValue = 1; }

const service = new SimulationService();
const res1 = service.step(nodes, edges, 'micro', 1, [], graph.parameters);

console.log('res1.pendingTasks:', res1.pendingTasks.map(t => t.sourceId + '->' + t.targetId));
