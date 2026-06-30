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
    
    c = c.replace(/@\/app\/features\//g, '@/features/');
    c = c.replace(/@\/app\/store\//g, '@/shared/store/');
    c = c.replace(/@store\//g, '@/shared/store/');
    c = c.replace(/@\/app\/shared\//g, '@/shared/');
    
    if(c !== o) {
      fs.writeFileSync(f, c);
      console.log('Updated', f);
    }
  }
});
