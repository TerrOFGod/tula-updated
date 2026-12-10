const path = require('path');
const fs = require('fs');

const tsWorkerPath = path.join(__dirname, 'simulation.worker.ts');
if (fs.existsSync(tsWorkerPath)) {
  require('ts-node').register({
    project: path.resolve(__dirname, '../../../../tsconfig.json'),
    transpileOnly: true,
  });
  require('tsconfig-paths/register');
  module.exports = require(tsWorkerPath);
} else {
  module.exports = require('./simulation.worker.js');
}
