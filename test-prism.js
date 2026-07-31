const fs = require('fs');
const graph = JSON.parse(fs.readFileSync('lootRight.json', 'utf8'));
const formulas = [];
const pools = graph.nodes.filter(n => n.type === 'poolNode' || n.data?.struct === 'pool');
pools.forEach(pool => {
  const maxCap = pool.data?.range ? pool.data.range[1] : 100;
  formulas.push('P>=1.0 [ F ' + pool.id + ' > 0 ]');
  formulas.push('P>=1.0 [ F ' + pool.id + ' = 0 ]');
  formulas.push('P>=1.0 [ F ' + pool.id + ' >= ' + maxCap + ' ]');
});
const { VerificationDispatcher } = require('./packages/backend/dist/modules/verify/application/verification.dispatcher.js');
const { PrismExecutor } = require('./packages/backend/dist/modules/verify/infrastructure/prism.executor.js');
const { TemporaryFileService } = require('./packages/backend/dist/infrastructure/filesystem/temporary-file.service.js');
const { CommandExecutor } = require('./packages/backend/dist/infrastructure/process/command-executor.js');

const tempService = new TemporaryFileService();
const cmdExecutor = new CommandExecutor();
const prismExecutor = new PrismExecutor(tempService, cmdExecutor);
const dispatcher = new VerificationDispatcher({}, {}, prismExecutor);

dispatcher.dispatch(graph.nodes, graph.edges, formulas).then(res => {
  if (res.isFailure) {
    console.error('Failed:', res.error);
  } else {
    console.log('Length:', res.getValue().bulkResults?.length);
    console.log(res.getValue().bulkResults);
  }
}).catch(e => console.error(e));
