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
    
    c = c.replace(/@shared-config\//g, '@/shared/config/');
    c = c.replace(/@shared-utils\//g, '@/shared/utils/');
    c = c.replace(/@shared-types\//g, '@/shared/types/');
    c = c.replace(/@shared-adapters\//g, '@/shared/adapters/');
    c = c.replace(/@shared-hooks\//g, '@/shared/hooks/');
    c = c.replace(/@schema\//g, '@/shared/schema-form/');
    c = c.replace(/@\/shared\/api-client/g, '@/shared/api/api-client');
    
    if(c !== o) {
      fs.writeFileSync(f, c);
      console.log('Updated aliases in', f);
    }
  }
});
