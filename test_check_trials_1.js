const fs = require('fs');
const { SimulationService } = require('./packages/backend/dist/modules/simulation/application/simulation.service.js');

const graph = JSON.parse(fs.readFileSync('./video.json', 'utf8'));

// TRIALS_POOL
const trialsPool = graph.nodes.find(n => n.id === 'T_eqg8U7A2lWq3CX-RoY8');
trialsPool.data.value = 0;
trialsPool.data.initialValue = 0;

// RESOURCE_POOL
const resPool = graph.nodes.find(n => n.id === 'r-pjcimUJICD1Rvq6jnxl');
resPool.data.value = 1;
resPool.data.initialValue = 0;

// CHECK_TRIALS
const checkTrials = graph.nodes.find(n => n.id === '9Q6AeMPYdWR2dJI39SceS');
checkTrials.data.value = 1;
checkTrials.data.initialValue = 1;

let nodes = [...graph.nodes];
let edges = [...graph.edges];

const service = new SimulationService();
let pendingTasks = [];
for (let i = 0; i < 2; i++) {
    console.log('--- Step', i, '---');
    const plan = service.step(nodes, edges, 'micro', 1, pendingTasks, graph.parameters);
    console.log('trees:', plan.trees.map(t => t.sourceId + '->' + t.targetId));
    console.log('pendingTasks:', plan.pendingTasks.map(t => t.sourceId + '->' + t.targetId));
    
    for (const p of plan.statePatches) {
        const n = nodes.find(nx => nx.id === p.nodeId);
        if (n && p.data.value !== undefined) {
            n.data.value = p.data.value;
        }
    }
    
    pendingTasks = plan.pendingTasks;
}
