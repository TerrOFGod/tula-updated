const fs = require('fs');
const graph = JSON.parse(fs.readFileSync('/app/lootRight.json', 'utf8'));
const { dispatchVerification } = require('/app/packages/verification-engine/dist/dispatcher.js');
const formulas = [];
const pools = graph.nodes.filter(n => n.type === 'poolNode' || n.data?.struct === 'pool');
pools.forEach(pool => {
  const maxCap = pool.data?.range ? pool.data.range[1] : 100;
  formulas.push('P>=1.0 [ F ' + pool.id + ' > 0 ]');
  formulas.push('P>=1.0 [ F ' + pool.id + ' = 0 ]');
  formulas.push('P>=1.0 [ F ' + pool.id + ' >= ' + maxCap + ' ]');
});
const res = dispatchVerification(graph.nodes, graph.edges, formulas[0]);
console.log(res.code);
