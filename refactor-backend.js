"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var ts_morph_1 = require("ts-morph");
var path = require("path");
var project = new ts_morph_1.Project({
    tsConfigFilePath: 'packages/backend/tsconfig.json',
});
var modules = ['auth', 'balance', 'graphs', 'simulation', 'users', 'verify'];
var basePath = path.join(__dirname, 'packages', 'backend', 'src');
// 1. Move global DTOs
var globalDtos = [
    { name: 'balance.dto.ts', module: 'balance' },
    { name: 'simulation.dto.ts', module: 'simulation' },
    { name: 'verify.dto.ts', module: 'verify' },
    { name: 'shared-node-edge.dto.ts', module: 'graphs' },
];
for (var _i = 0, globalDtos_1 = globalDtos; _i < globalDtos_1.length; _i++) {
    var dto = globalDtos_1[_i];
    var file = project.getSourceFile(path.join(basePath, 'dto', dto.name));
    if (file) {
        var newDir = project.createDirectory(path.join(basePath, 'modules', dto.module, 'api', 'dto'));
        console.log("Moving ".concat(dto.name, " to ").concat(newDir.getPath()));
        file.moveToDirectory(newDir);
    }
    else {
        console.warn("File not found: ".concat(dto.name));
    }
}
// 2. Refactor each module
for (var _a = 0, modules_1 = modules; _a < modules_1.length; _a++) {
    var mod = modules_1[_a];
    var modDir = project.getDirectory(path.join(basePath, mod));
    if (!modDir) {
        console.warn("Module dir not found: ".concat(mod));
        continue;
    }
    var newModDir = project.createDirectory(path.join(basePath, 'modules', mod));
    var apiDir = project.createDirectory(path.join(basePath, 'modules', mod, 'api'));
    var appDir = project.createDirectory(path.join(basePath, 'modules', mod, 'application'));
    var domainDir = project.createDirectory(path.join(basePath, 'modules', mod, 'domain'));
    var infraDir = project.createDirectory(path.join(basePath, 'modules', mod, 'infrastructure'));
    var files = modDir.getSourceFiles();
    for (var _b = 0, files_1 = files; _b < files_1.length; _b++) {
        var file = files_1[_b];
        var fileName = file.getBaseName();
        if (fileName.endsWith('.controller.ts')) {
            file.moveToDirectory(apiDir);
        }
        else if (fileName.endsWith('.service.ts')) {
            file.moveToDirectory(appDir);
        }
        else if (fileName.endsWith('.module.ts')) {
            file.moveToDirectory(newModDir);
        }
        else if (fileName.endsWith('.guard.ts') || fileName.endsWith('.strategy.ts')) {
            file.moveToDirectory(apiDir);
        }
        else {
            file.moveToDirectory(newModDir);
        }
    }
    // Also move nested directories inside the module (like auth/dto)
    var dirs = modDir.getDirectories();
    for (var _c = 0, dirs_1 = dirs; _c < dirs_1.length; _c++) {
        var dir = dirs_1[_c];
        var dirName = dir.getBaseName();
        if (dirName === 'dto') {
            var targetDtoDir = project.createDirectory(path.join(basePath, 'modules', mod, 'api', 'dto'));
            for (var _d = 0, _e = dir.getSourceFiles(); _d < _e.length; _d++) {
                var f = _e[_d];
                f.moveToDirectory(targetDtoDir);
            }
        }
    }
}
project.save().then(function () {
    console.log('Backend refactoring completed.');
}).catch(console.error);
