"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TreeBasedEngine = void 0;
var graph_1 = require("../core/graph");
var utils_1 = require("../utils");
var tree_builder_service_1 = require("./tree-builder.service");
var tree_executor_service_1 = require("./tree-executor.service");
function createDefaultState(node) {
    var _a, _b, _c;
    var type = (0, utils_1.getNodeType)(node);
    if (type === "pool") {
        var value = typeof ((_a = node.data) === null || _a === void 0 ? void 0 : _a.value) === "number"
            ? node.data.value
            : typeof ((_b = node.data) === null || _b === void 0 ? void 0 : _b.initialValue) === "number"
                ? node.data.initialValue
                : 0;
        return { type: "pool", value: (0, utils_1.clampInt)(value) };
    }
    if (type === "delay") {
        var buffer = Array.isArray((_c = node.data) === null || _c === void 0 ? void 0 : _c.buffer) ? node.data.buffer : [];
        return { type: "delay", buffer: buffer };
    }
    return { type: "default" };
}
function mergeStates(existing, nodes) {
    var next = new Map();
    for (var _i = 0, nodes_1 = nodes; _i < nodes_1.length; _i++) {
        var node = nodes_1[_i];
        var current = existing.get(node.id);
        if (current) {
            next.set(node.id, current);
        }
        else {
            next.set(node.id, createDefaultState(node));
        }
    }
    return next;
}
function buildStateSnapshot(nodes, edges) {
    return (0, graph_1.buildGraph)(nodes, edges);
}
function getReadyDelayCount(state) {
    if (!state || state.type !== "delay")
        return 0;
    return state.buffer.filter(function (entry) { return entry.remainingSteps <= 0 && entry.amount > 0; }).length;
}
/**
 * Checks whether the node data has changed in a way that requires updating its state.
 */
function hasNodeDataChanged(oldNode, newNode) {
    if (!oldNode)
        return true; // new node
    var oldData = oldNode.data;
    var newData = newNode.data;
    // For pools, compare initialValue and value
    var nodeType = (0, utils_1.getNodeType)(newNode);
    if (nodeType === "pool") {
        if (oldData.initialValue !== newData.initialValue)
            return true;
        if (oldData.value !== newData.value)
            return true;
    }
    return false;
}
/**
 * Updates the node state based on new data.
 * For pools: if initialValue changed -> set value = initialValue.
 * If value changed (from UI) -> set value = new value.
 */
function updateNodeState(oldState, newNode, keepOldValue) {
    var _a, _b;
    if (keepOldValue === void 0) { keepOldValue = false; }
    var nodeType = (0, utils_1.getNodeType)(newNode);
    if (nodeType === "pool") {
        var initialValue = typeof ((_a = newNode.data) === null || _a === void 0 ? void 0 : _a.initialValue) === "number"
            ? newNode.data.initialValue
            : 0;
        var newValue = initialValue;
        // If we want to keep the old value (e.g., during a normal graph update without changes)
        if (keepOldValue && oldState && oldState.type === "pool") {
            newValue = oldState.value;
        }
        // If node data has explicit value (from UI) - use it
        if (typeof ((_b = newNode.data) === null || _b === void 0 ? void 0 : _b.value) === "number" && newNode.data.value !== newValue) {
            newValue = newNode.data.value;
        }
        return { type: "pool", value: (0, utils_1.clampInt)(newValue) };
    }
    if (nodeType === "delay") {
        if (oldState && oldState.type === "delay")
            return oldState;
        return { type: "delay", buffer: [] };
    }
    return { type: "default" };
}
var TreeBasedEngine = /** @class */ (function () {
    function TreeBasedEngine(nodes, edges, options) {
        var _this = this;
        var _a;
        this.nodeStates = new Map();
        this.time = 0;
        this.pendingEvents = [];
        this.prevNodesMap = new Map(); // keep previous nodes
        this.observers = [];
        this.builder = new tree_builder_service_1.TreeBuilderService();
        this.executor = new tree_executor_service_1.TreeExecutorService();
        this.graph = buildStateSnapshot(nodes, edges);
        this.nodeStates = new Map(nodes.map(function (node) { return [node.id, createDefaultState(node)]; }));
        nodes.forEach(function (node) { return _this.prevNodesMap.set(node.id, __assign({}, node)); });
        this.commitStore = options === null || options === void 0 ? void 0 : options.commitStore;
        this.random = (_a = options === null || options === void 0 ? void 0 : options.random) !== null && _a !== void 0 ? _a : Math.random;
    }
    /**
     * Synchronizes pool values with their initialValue.
     * Called before building transfer trees at each step.
     */
    TreeBasedEngine.prototype.syncInitialValues = function () {
        var _a;
        for (var _i = 0, _b = this.graph.nodes.values(); _i < _b.length; _i++) {
            var node = _b[_i];
            if ((0, utils_1.getNodeType)(node) !== "pool")
                continue;
            var initialValue = (_a = node.data) === null || _a === void 0 ? void 0 : _a.initialValue;
            if (typeof initialValue !== "number" || isNaN(initialValue))
                continue;
            var state = this.nodeStates.get(node.id);
            if (!state || state.type !== "pool")
                continue;
            var currentValue = (0, utils_1.clampInt)(state.value);
            var targetValue = (0, utils_1.clampInt)(initialValue);
            if (currentValue !== targetValue) {
                state.value = targetValue;
                this.nodeStates.set(node.id, state);
                this.commitNodePatch(node.id, {
                    value: targetValue,
                    label: String(targetValue),
                });
            }
        }
    };
    TreeBasedEngine.prototype.updateGraph = function (nodes, edges) {
        var _this = this;
        // Keep a copy of old nodes before updating the graph
        var oldNodesMap = new Map(this.prevNodesMap);
        // Build new graph
        var newGraph = buildStateSnapshot(nodes, edges);
        // Update states
        var newStates = new Map();
        for (var _i = 0, nodes_2 = nodes; _i < nodes_2.length; _i++) {
            var newNode = nodes_2[_i];
            var oldNode = oldNodesMap.get(newNode.id);
            var changed = hasNodeDataChanged(oldNode, newNode);
            var oldState = this.nodeStates.get(newNode.id);
            if (!oldState || changed) {
                // New node or data changed - create state based on new data
                newStates.set(newNode.id, updateNodeState(oldState, newNode, false));
            }
            else {
                // Data did not change - keep current state
                newStates.set(newNode.id, oldState);
            }
        }
        // Update fields
        this.graph = newGraph;
        this.nodeStates = newStates;
        // Save current nodes for future comparison
        this.prevNodesMap.clear();
        nodes.forEach(function (node) { return _this.prevNodesMap.set(node.id, __assign({}, node)); });
    };
    TreeBasedEngine.prototype.getTime = function () {
        return this.time;
    };
    TreeBasedEngine.prototype.getNodeState = function (nodeId) {
        return this.nodeStates.get(nodeId);
    };
    TreeBasedEngine.prototype.setNodeState = function (nodeId, state) {
        this.nodeStates.set(nodeId, state);
    };
    TreeBasedEngine.prototype.getAllNodeStates = function () {
        return this.nodeStates;
    };
    TreeBasedEngine.prototype.addObserver = function (observer) {
        if (!this.observers.includes(observer)) {
            this.observers.push(observer);
        }
    };
    TreeBasedEngine.prototype.removeObserver = function (observer) {
        this.observers = this.observers.filter(function (o) { return o !== observer; });
    };
    TreeBasedEngine.prototype.pushEvent = function (event) {
        this.pendingEvents.push(event);
        this.observers.forEach(function (observer) {
            var _a;
            (_a = observer.onEventPushed) === null || _a === void 0 ? void 0 : _a.call(observer, event);
        });
    };
    TreeBasedEngine.prototype.commitNodePatch = function (nodeId, data) {
        var _a;
        void ((_a = this.commitStore) === null || _a === void 0 ? void 0 : _a.call(this, nodeId, data));
        this.pushEvent({
            type: "NODE_UPDATED",
            nodeId: nodeId,
            data: data,
        });
        this.observers.forEach(function (observer) {
            var _a;
            (_a = observer.onNodeUpdated) === null || _a === void 0 ? void 0 : _a.call(observer, nodeId, data);
        });
    };
    TreeBasedEngine.prototype.getNode = function (nodeId) {
        return this.graph.nodes.get(nodeId);
    };
    TreeBasedEngine.prototype.getEdge = function (edgeId) {
        return this.graph.edges.get(edgeId);
    };
    TreeBasedEngine.prototype.getEdges = function () {
        return Array.from(this.graph.edges.values());
    };
    TreeBasedEngine.prototype.getNodes = function () {
        return Array.from(this.graph.nodes.values());
    };
    TreeBasedEngine.prototype.getDelayBuffer = function (state) {
        return state && state.type === "delay" ? state : undefined;
    };
    TreeBasedEngine.prototype.getBehaviorContext = function () {
        var _this = this;
        return {
            getNode: function (id) { return _this.getNode(id); },
            getNodeState: function (id) { return _this.getNodeState(id); },
            setNodeState: function (id, state) { return _this.setNodeState(id, state); },
            commitNodePatch: function (id, data) { return _this.commitNodePatch(id, data); },
            pushEvent: function (event) { return _this.pushEvent(event); },
        };
    };
    TreeBasedEngine.prototype.collectRootTrees = function (missedEdges) {
        var ctx = {
            graph: this.graph,
            nodeStates: this.nodeStates,
            time: this.time,
            random: this.random,
            commitStore: this.commitStore,
            missedEdges: missedEdges,
        };
        return this.builder.buildForest(ctx);
    };
    TreeBasedEngine.prototype.step = function () {
        var missedEdges = [];
        var trees = this.collectRootTrees(missedEdges);
        var groups = this.builder.groupTrees(trees);
        return {
            trees: trees,
            groups: groups,
            processedTrees: trees.length,
            events: [],
            time: this.time,
            missedEdges: missedEdges,
        };
    };
    TreeBasedEngine.prototype.consumeEvents = function () {
        var events = __spreadArray([], this.pendingEvents, true);
        this.pendingEvents = [];
        return events;
    };
    TreeBasedEngine.prototype.advanceTime = function () {
        this.time += 1;
        for (var _i = 0, _a = this.graph.nodes.values(); _i < _a.length; _i++) {
            var node = _a[_i];
            var state = this.nodeStates.get(node.id);
            if (!state || state.type !== "delay")
                continue;
            state.buffer = state.buffer.map(function (entry) {
                return entry.remainingSteps > 0
                    ? __assign(__assign({}, entry), { remainingSteps: entry.remainingSteps - 1 }) : entry;
            });
            this.nodeStates.set(node.id, state);
            var readyCount = getReadyDelayCount(state);
            if (readyCount > 0) {
                this.commitNodePatch(node.id, {
                    buffer: state.buffer,
                    bufferSize: state.buffer.length,
                    readyCount: readyCount,
                });
            }
        }
    };
    TreeBasedEngine.prototype.withdrawUnit = function (sourceNodeId, amount, bufferEntryId) {
        if (amount === void 0) { amount = 1; }
        this.executor.withdrawUnit(this.getBehaviorContext(), sourceNodeId, amount, bufferEntryId);
    };
    TreeBasedEngine.prototype.depositUnit = function (targetNodeId, amount, context) {
        if (amount === void 0) { amount = 1; }
        this.executor.depositUnit(this.getBehaviorContext(), targetNodeId, amount, context);
    };
    TreeBasedEngine.prototype.finalizeTree = function (tree) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.executor.finalizeTree(this.getBehaviorContext(), tree)];
            });
        });
    };
    TreeBasedEngine.prototype.commitTree = function (tree) {
        return this.finalizeTree(tree);
    };
    TreeBasedEngine.prototype.executeTree = function (tree) {
        this.executor.executeTree(this.getBehaviorContext(), tree);
    };
    TreeBasedEngine.prototype.executeTrees = function (trees) {
        this.executor.executeTrees(this.getBehaviorContext(), trees);
    };
    return TreeBasedEngine;
}());
exports.TreeBasedEngine = TreeBasedEngine;
