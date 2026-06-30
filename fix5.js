const fs = require('fs');
const path = require('path');

function walk(dir, cb) {
  fs.readdirSync(dir).forEach(f => {
    const fp = path.join(dir, f);
    if(fs.statSync(fp).isDirectory()) walk(fp, cb);
    else cb(fp);
  });
}

walk('./packages/frontend/src/widgets', f => {
  if(f.endsWith('.tsx') || f.endsWith('.ts')) {
    let c = fs.readFileSync(f, 'utf8');
    let o = c;
    c = c.replace(/['"]\.\.\/ui\/(.*?)['"]/g, "'@/shared/ui/$1'");
    if(c !== o) {
      fs.writeFileSync(f, c);
      console.log('Updated', f);
    }
  }
});
