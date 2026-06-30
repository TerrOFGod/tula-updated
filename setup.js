const fs = require('fs');
const path = require('path');

const packages = [
  'shared-types',
  'shared-utils',
  'shared-schema',
  'simulation-engine',
  'graph-engine',
  'verification-engine'
];

const tsconfig = {
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2021",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test", "**/*spec.ts"]
};

for (const pkg of packages) {
  const pkgPath = path.join(__dirname, 'packages', pkg);
  
  const packageJson = {
    "name": `@tula/${pkg}`,
    "version": "0.1.0",
    "main": "dist/index.js",
    "types": "dist/index.d.ts",
    "scripts": {
      "build": "tsc"
    },
    "dependencies": {},
    "devDependencies": {
      "typescript": "^5.7.2"
    }
  };

  fs.writeFileSync(path.join(pkgPath, 'package.json'), JSON.stringify(packageJson, null, 2));
  fs.writeFileSync(path.join(pkgPath, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2));
  fs.writeFileSync(path.join(pkgPath, 'src', 'index.ts'), '// Export module here\n');
}
