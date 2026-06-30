const fs = require('fs');
const path = require('path');

function walk(dir, cb) {
  fs.readdirSync(dir).forEach(f => {
    const fp = path.join(dir, f);
    if(fs.statSync(fp).isDirectory()) walk(fp, cb);
    else cb(fp);
  });
}

walk('./packages/frontend/src', f => {
  if(f.endsWith('.tsx') || f.endsWith('.ts')) {
    let c = fs.readFileSync(f, 'utf8');
    let o = c;
    
    c = c.replace(/@\/shared\/simulation\/tree\/hooks\/use-simulation/g, '@/features/simulation/hooks/use-simulation');
    c = c.replace(/@\/shared\/node-info-fields/g, '@/entities/node/node-info-fields');
    c = c.replace(/\.\.\/\.\.\/features\/nodes\/factories\/node-creator\.registry/g, '@/features/nodes/factories/node-creator.registry');
    c = c.replace(/@\/hooks\/use-mobile/g, '@/shared/hooks/use-mobile');
    
    if(c !== o) {
      fs.writeFileSync(f, c);
      console.log('Updated', f);
    }
  }
});
