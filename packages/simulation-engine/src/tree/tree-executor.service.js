"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TreeExecutorService = void 0;
var behavior_registry_1 = require("./strategies/behavior-registry");
var utils_1 = require("../utils");
var TreeExecutorService = /** @class */ (function () {
    function TreeExecutorService() {
    }
    TreeExecutorService.prototype.withdrawUnit = function (context, sourceNodeId, amount, bufferEntryId) {
        if (amount === void 0) { amount = 1; }
        var delta = (0, utils_1.clampInt)(amount);
        if (delta <= 0)
            return;
        var node = context.getNode(sourceNodeId);
        if (!node)
            return;
        var nodeType = (0, utils_1.getNodeType)(node);
        var registry = behavior_registry_1.NodeBehaviorRegistry.getInstance();
        var behavior = registry.getBehavior(nodeType);
        if (behavior && behavior.withdraw) {
            behavior.withdraw(context, sourceNodeId, delta, bufferEntryId);
        }
    };
    TreeExecutorService.prototype.depositUnit = function (context, targetNodeId, amount, depositContext) {
        if (amount === void 0) { amount = 1; }
        var delta = (0, utils_1.clampInt)(amount);
        if (delta <= 0)
            return;
        var targetNode = context.getNode(targetNodeId);
        if (!targetNode)
            return;
        var targetType = (0, utils_1.getNodeType)(targetNode);
        var registry = behavior_registry_1.NodeBehaviorRegistry.getInstance();
        var behavior = registry.getBehavior(targetType);
        if (behavior && behavior.deposit) {
            behavior.deposit(context, targetNodeId, delta, depositContext);
        }
    };
    TreeExecutorService.prototype.finalizeTree = function (context, tree) {
        return __awaiter(this, void 0, void 0, function () {
            var events, registry, walk;
            return __generator(this, function (_a) {
                events = [];
                registry = behavior_registry_1.NodeBehaviorRegistry.getInstance();
                walk = function (node) {
                    var targetNode = context.getNode(node.targetId);
                    if (!targetNode) {
                        node.children.forEach(walk);
                        return;
                    }
                    var nodeType = (0, utils_1.getNodeType)(targetNode);
                    var behavior = registry.getBehavior(nodeType);
                    if (behavior && behavior.finalize) {
                        behavior.finalize(context, targetNode, events);
                    }
                    node.children.forEach(walk);
                };
                walk(tree);
                events.push({
                    type: "TREE_COMMITTED",
                    treeId: tree.id,
                    rootSourceId: tree.sourceId,
                    rootTargetId: tree.targetId,
                    amount: tree.amount,
                });
                events.forEach(function (event) {
                    context.pushEvent(event);
                });
                return [2 /*return*/, events];
            });
        });
    };
    TreeExecutorService.prototype.executeTree = function (context, tree) {
        var _this = this;
        var _a;
        if (!tree.skipWithdraw) {
            this.withdrawUnit(context, tree.sourceId, tree.amount, tree.bufferEntryId);
        }
        var targetNode = context.getNode(tree.targetId);
        var targetPoolId = undefined;
        if (targetNode && (0, utils_1.getNodeType)(targetNode) === "consumer") {
            var raw = (_a = targetNode.data) === null || _a === void 0 ? void 0 : _a.targetPoolId;
            targetPoolId = typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : undefined;
        }
        this.depositUnit(context, tree.targetId, tree.amount, {
            sourceNodeId: tree.sourceId,
            skipWithdraw: tree.skipWithdraw,
            targetPoolId: targetPoolId,
        });
        void this.finalizeTree(context, tree);
        if (tree.children) {
            tree.children.forEach(function (child) { return _this.executeTree(context, child); });
        }
    };
    TreeExecutorService.prototype.executeTrees = function (context, trees) {
        var _this = this;
        trees.forEach(function (tree) { return _this.executeTree(context, tree); });
    };
    return TreeExecutorService;
}());
exports.TreeExecutorService = TreeExecutorService;
