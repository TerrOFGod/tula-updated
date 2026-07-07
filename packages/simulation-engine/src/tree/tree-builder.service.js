"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TreeBuilderService = void 0;
var tree_builder_1 = require("./tree-builder");
var TreeBuilderService = /** @class */ (function () {
    function TreeBuilderService() {
    }
    TreeBuilderService.prototype.buildForest = function (ctx) {
        return (0, tree_builder_1.buildTransferForest)(ctx);
    };
    TreeBuilderService.prototype.groupTrees = function (trees) {
        return (0, tree_builder_1.groupTreesByPriority)(trees);
    };
    return TreeBuilderService;
}());
exports.TreeBuilderService = TreeBuilderService;
