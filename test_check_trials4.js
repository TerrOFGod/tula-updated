const fs = require('fs');

const { TreeExecutorService } = require('./packages/simulation-engine/dist/tree/tree-executor.service.js');
const origExec = TreeExecutorService.prototype.executeTree;
TreeExecutorService.prototype.executeTree = function(ctx, t) {
    origExec.call(this, ctx, t);
    if (t.sourceId === '9Q6AeMPYdWR2dJI39SceS') {
        console.log('EXEC TREE:', t.targetId, 'aborted:', t.aborted, 'srcState:', ctx.nodeStates.get(t.sourceId));
    }
};

const { SimulationService } = require('./packages/backend/dist/modules/simulation/application/simulation.service.js');
const graph = JSON.parse(fs.readFileSync('./video.json', 'utf8'));

// TRIALS_POOL
const trialsPool = graph.nodes.find(n => n.id === 'T_eqg8U7A2lWq3CX-RoY8');
trialsPool.data.value = 0;
trialsPool.data.initialValue = 0;

// RESOURCE_POOL
const resPool = graph.nodes.find(n => n.id === 'r-pjcimUJICD1Rvq6jnxl');
resPool.data.value = 0;
resPool.data.initialValue = 0;

// source
const sourceNode = { id: 'TEST_SRC', type: 'source', data: { struct: 'source' } };
const testEdge = { id: 'TEST_EDGE', source: 'TEST_SRC', target: '9Q6AeMPYdWR2dJI39SceS', data: { value: 1 } };

let nodes = [...graph.nodes, sourceNode];
let edges = [...graph.edges, testEdge];

const service = new SimulationService();
let pendingTasks = [];
for (let i = 0; i < 3; i++) {
    console.log('--- Step', i, '---');
    const plan = service.step(nodes, edges, 'micro', 1, pendingTasks, graph.parameters);
    console.log('trees:', plan.trees.map(t => t.sourceId + '->' + t.targetId));
    
    for (const p of plan.statePatches) {
        const n = nodes.find(nx => nx.id === p.nodeId);
        if (n && p.data.value !== undefined) {
            n.data.value = p.data.value;
        }
    }
    
    pendingTasks = plan.pendingTasks;
}
