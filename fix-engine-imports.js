const fs = require('fs');
const path = require('path');

function walk(dir, cb) {
  fs.readdirSync(dir).forEach(f => {
    const fp = path.join(dir, f);
    if(fs.statSync(fp).isDirectory()) walk(fp, cb);
    else cb(fp);
  });
}

walk('./packages/backend/src', f => {
  if(f.endsWith('.ts')) {
    let c = fs.readFileSync(f, 'utf8');
    let o = c;
    c = c.replace(/['"]\.\.?\/.*\/core\/simulation.*?['"]/g, "'@tula/simulation-engine'");
    c = c.replace(/['"]\.\.?\/.*\/core\/verification.*?['"]/g, "'@tula/verification-engine'");
    c = c.replace(/['"]\.\.?\/.*\/core\/(clustering|deadlock|scenario).*?['"]/g, "'@tula/graph-engine'");
    if(c !== o) {
      fs.writeFileSync(f, c);
      console.log('Updated engine imports in', f);
    }
  }
});
