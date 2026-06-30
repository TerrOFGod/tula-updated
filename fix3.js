const fs = require('fs');
const path = require('path');

// Update package.json
const p = require('./packages/verification-engine/package.json');
p.dependencies = p.dependencies || {};
p.dependencies['@xyflow/react'] = '^12.4.2';
p.dependencies['@tula/simulation-engine'] = 'workspace:*';
fs.writeFileSync('./packages/verification-engine/package.json', JSON.stringify(p, null, 2));

// Update imports
function walk(dir, cb) {
  fs.readdirSync(dir).forEach(f => {
    const fp = path.join(dir, f);
    if(fs.statSync(fp).isDirectory()) walk(fp, cb);
    else cb(fp);
  });
}
walk('./packages/verification-engine/src', f => {
  if(f.endsWith('.ts')) {
    let c = fs.readFileSync(f, 'utf8');
    let o = c;
    c = c.replace(/['"]\.\.\/\.\.\/simulation\/.*?['"]/g, "'@tula/simulation-engine'");
    if(c !== o) {
      fs.writeFileSync(f, c);
      console.log('Updated verification engine imports in', f);
    }
  }
});
