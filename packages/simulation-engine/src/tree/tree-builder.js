"use strict";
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
exports.findRootSources = findRootSources;
exports.buildTransferTree = buildTransferTree;
exports.buildSourceGenerationTrees = buildSourceGenerationTrees;
exports.buildTransferForest = buildTransferForest;
exports.groupTreesByPriority = groupTreesByPriority;
var shared_types_1 = require("@tula/shared-types");
var condition_utils_1 = require("../core/edge-strategies/condition-utils");
var utils_1 = require("../utils");
var DEFAULT_RANDOM = function () { return Math.random(); };
function getRandom(ctx) {
    return ctx.random ? ctx.random() : DEFAULT_RANDOM();
}
function getPoolStateValue(node, state) {
    var _a, _b;
    if (state && state.type === "pool") {
        return (0, utils_1.clampInt)(state.value);
    }
    var value = typeof ((_a = node.data) === null || _a === void 0 ? void 0 : _a.value) === "number"
        ? node.data.value
        : typeof ((_b = node.data) === null || _b === void 0 ? void 0 : _b.initialValue) === "number"
            ? node.data.initialValue
            : 0;
    return (0, utils_1.clampInt)(value);
}
/**
 * Applies modifier: copies the current value of the source pool
 * into the target node (sendAmount for Pool or consumptionAmount for Consumer).
 */
function applyModifierEdge(sourceNode, edge, ctx) {
    var _a, _b, _c, _d, _e, _f;
    var targetNode = ctx.graph.nodes.get(edge.target);
    if (!targetNode)
        return;
    var sourceType = (0, utils_1.getNodeType)(sourceNode);
    if (sourceType !== "pool")
        return; // only from pool
    var targetType = (0, utils_1.getNodeType)(targetNode);
    if (targetType !== "pool" && targetType !== "consumer")
        return;
    // Get current value of the source pool
    var state = ctx.nodeStates.get(sourceNode.id);
    var sourceValue = 0;
    if (state && state.type === "pool") {
        sourceValue = state.value;
    }
    else {
        sourceValue =
            typeof ((_a = sourceNode.data) === null || _a === void 0 ? void 0 : _a.value) === "number" ? sourceNode.data.value : 0;
    }
    if (sourceValue <= 0)
        return;
    if (targetType === "pool") {
        var outgoing = getOutgoingEdges(ctx, targetNode.id).filter(function (e) { return !(0, utils_1.isTriggerEdge)(e) && !(0, utils_1.isModifierEdge)(e); });
        for (var _i = 0, outgoing_1 = outgoing; _i < outgoing_1.length; _i++) {
            var outEdge = outgoing_1[_i];
            if (((_b = outEdge.data) === null || _b === void 0 ? void 0 : _b.value) !== sourceValue) {
                if (!outEdge.data)
                    outEdge.data = {};
                outEdge.data.value = sourceValue;
                (_c = ctx.commitStore) === null || _c === void 0 ? void 0 : _c.call(ctx, outEdge.id, { value: sourceValue });
            }
        }
    }
    else if (targetType === "consumer") {
        var incomingIds = (_d = ctx.graph.incoming.get(targetNode.id)) !== null && _d !== void 0 ? _d : [];
        var incoming = incomingIds
            .map(function (id) { return ctx.graph.edges.get(id); })
            .filter(function (e) {
            if (!e)
                return false;
            return !(0, utils_1.isTriggerEdge)(e) && !(0, utils_1.isModifierEdge)(e);
        });
        for (var _g = 0, incoming_1 = incoming; _g < incoming_1.length; _g++) {
            var inEdge = incoming_1[_g];
            if (((_e = inEdge.data) === null || _e === void 0 ? void 0 : _e.value) !== sourceValue) {
                if (!inEdge.data)
                    inEdge.data = {};
                inEdge.data.value = sourceValue;
                (_f = ctx.commitStore) === null || _f === void 0 ? void 0 : _f.call(ctx, inEdge.id, { value: sourceValue });
            }
        }
    }
}
function getDelayState(state) {
    return state && state.type === "delay" ? state : undefined;
}
function getOutgoingEdges(ctx, nodeId) {
    var _a;
    var edgeIds = (_a = ctx.graph.outgoing.get(nodeId)) !== null && _a !== void 0 ? _a : [];
    return edgeIds
        .map(function (edgeId) { return ctx.graph.edges.get(edgeId); })
        .filter(function (edge) { return Boolean(edge); });
}
function makeTreeNodeId(sourceId, targetId, edgeId, path) {
    return "".concat(sourceId, "\u2192").concat(targetId, "#").concat(edgeId).concat(path ? "@".concat(path) : "");
}
function getEdgeWeight(edge) {
    var _a, _b;
    var data = (_a = edge.data) !== null && _a !== void 0 ? _a : {};
    var explicit = (_b = data.probabilityValue) !== null && _b !== void 0 ? _b : data.probability;
    var num = Number(explicit);
    if (!Number.isNaN(num) && Number.isFinite(num) && num > 0) {
        return num;
    }
    return 1;
}
function splitEqually(amount, count) {
    var safeAmount = (0, utils_1.clampInt)(amount);
    if (count <= 0 || safeAmount <= 0)
        return [];
    var base = Math.floor(safeAmount / count);
    var remainder = safeAmount % count;
    return Array.from({ length: count }, function () {
        var extra = remainder > 0 ? 1 : 0;
        if (remainder > 0)
            remainder -= 1;
        return base + extra;
    });
}
function splitProportionally(amount, targets) {
    var _a;
    var result = new Map();
    var totalDesired = targets.reduce(function (sum, t) { return sum + t.desired; }, 0);
    if (amount <= 0 || totalDesired <= 0) {
        targets.forEach(function (t) { return result.set(t.edge.id, 0); });
        return result;
    }
    var allocated = 0;
    targets.forEach(function (t) {
        var share = Math.floor((amount * t.desired) / totalDesired);
        result.set(t.edge.id, share);
        allocated += share;
    });
    var remainder = amount - allocated;
    if (remainder > 0 && targets.length > 0) {
        var sorted = __spreadArray([], targets, true).sort(function (a, b) { return b.desired - a.desired; });
        var top_1 = sorted[0];
        result.set(top_1.edge.id, ((_a = result.get(top_1.edge.id)) !== null && _a !== void 0 ? _a : 0) + remainder);
    }
    return result;
}
function getEdgeGenerationAmount(node, edge, ctx) {
    var _a, _b, _c, _d, _e, _f, _g;
    var distributionType = String((_b = (_a = node.data) === null || _a === void 0 ? void 0 : _a.distributionType) !== null && _b !== void 0 ? _b : "temporal").toLowerCase();
    if (distributionType === "temporal") {
        var startTurn = typeof ((_c = node.data) === null || _c === void 0 ? void 0 : _c.startTurn) === "number" ? node.data.startTurn : 0;
        var interval = typeof ((_d = node.data) === null || _d === void 0 ? void 0 : _d.interval) === "number" ? node.data.interval : 1;
        if (ctx.time < startTurn)
            return 0;
        if (interval <= 0)
            return 0;
        if ((ctx.time - startTurn) % interval !== 0)
            return 0;
    }
    var baseRate = (0, utils_1.resolveEdgeValue)(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
    if (distributionType === "normal") {
        var mean = typeof ((_e = node.data) === null || _e === void 0 ? void 0 : _e.mean) === "number" ? node.data.mean : baseRate;
        var stddev = typeof ((_f = node.data) === null || _f === void 0 ? void 0 : _f.stddev) === "number"
            ? node.data.stddev
            : Math.max(0, mean * 0.1);
        var u1 = Math.max(1e-9, getRandom(ctx));
        var u2 = Math.max(1e-9, getRandom(ctx));
        var boxMuller = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        return (0, utils_1.clampInt)(mean + boxMuller * stddev);
    }
    if (distributionType === "exponential") {
        var rate = typeof ((_g = node.data) === null || _g === void 0 ? void 0 : _g.rate) === "number" && node.data.rate > 0
            ? node.data.rate
            : 1;
        var u = Math.max(1e-9, getRandom(ctx));
        return (0, utils_1.clampInt)(-Math.log(1 - u) / rate);
    }
    return (0, utils_1.clampInt)(baseRate);
}
function getConverterOutgoingAmountForEdge(converterNode, incomingEdge, outgoingEdge, incomingAmount, ctx) {
    var inVal = (0, utils_1.resolveEdgeValue)(incomingEdge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
    var outVal = (0, utils_1.resolveEdgeValue)(outgoingEdge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
    var ratio = inVal > 0 ? (outVal / inVal) : outVal;
    return (0, utils_1.clampInt)(incomingAmount * ratio);
}
function buildOutgoingAllocations(sourceNode, amount, ctx, outgoingEdges) {
    var _a, _b, _c, _d;
    var resourceEdges = outgoingEdges.filter(function (edge) { return !(0, utils_1.isTriggerEdge)(edge); });
    var triggerEdges = outgoingEdges.filter(utils_1.isTriggerEdge);
    var allocations = [];
    for (var _i = 0, triggerEdges_1 = triggerEdges; _i < triggerEdges_1.length; _i++) {
        var edge = triggerEdges_1[_i];
        if ((0, utils_1.isProbabilisticEdge)(edge)) {
            var prob = getEdgeWeight(edge);
            var rand = getRandom(ctx);
            if (rand > prob) {
                (_a = ctx.missedEdges) === null || _a === void 0 ? void 0 : _a.push(edge.id);
                continue;
            }
        }
        allocations.push({ edge: edge, amount: 1, isTrigger: true });
    }
    // ---- Modifiers: apply immediately and exclude from resourceEdges ----
    var modifierEdges = resourceEdges.filter(utils_1.isModifierEdge);
    for (var _e = 0, modifierEdges_1 = modifierEdges; _e < modifierEdges_1.length; _e++) {
        var edge = modifierEdges_1[_e];
        applyModifierEdge(sourceNode, edge, ctx);
    }
    var nonModifierEdges = resourceEdges.filter(function (edge) { return !(0, utils_1.isModifierEdge)(edge); });
    if (nonModifierEdges.length === 0) {
        return allocations; // only trigger and modifiers
    }
    if (nonModifierEdges.length === 0) {
        return allocations;
    }
    var activeConditionalEdges = nonModifierEdges.filter(function (edge) {
        var _a, _b;
        return (0, utils_1.isConditionalEdge)(edge) &&
            (0, condition_utils_1.evaluateEdgeCondition)(edge, amount, String((_b = (_a = sourceNode.data) === null || _a === void 0 ? void 0 : _a.type) !== null && _b !== void 0 ? _b : "int"));
    });
    if (activeConditionalEdges.length > 0) {
        var shares_1 = splitEqually(amount, activeConditionalEdges.length);
        activeConditionalEdges.forEach(function (edge, idx) {
            var _a;
            var share = (_a = shares_1[idx]) !== null && _a !== void 0 ? _a : 0;
            if (share > 0)
                allocations.push({ edge: edge, amount: share, isTrigger: false });
        });
        return allocations;
    }
    var probabilisticEdges = nonModifierEdges.filter(utils_1.isProbabilisticEdge);
    if (probabilisticEdges.length > 0) {
        var sortedEdges = __spreadArray([], probabilisticEdges, true).sort(function (a, b) { return getEdgeWeight(b) - getEdgeWeight(a); });
        var remainingAmount = amount;
        var allEdges = Array.from(ctx.graph.edges.values());
        var allNodes = Array.from(ctx.graph.nodes.values());
        for (var i = 0; i < sortedEdges.length; i++) {
            var edge = sortedEdges[i];
            if (remainingAmount <= 0) {
                (_b = ctx.missedEdges) === null || _b === void 0 ? void 0 : _b.push(edge.id);
                continue;
            }
            var prob = getEdgeWeight(edge);
            var rand = getRandom(ctx);
            if (rand <= prob) {
                var desired = remainingAmount;
                if ((0, utils_1.getNodeType)(sourceNode) === "pool") {
                    desired = (0, utils_1.resolveEdgeValue)(edge, allEdges, allNodes);
                }
                else if ((0, utils_1.getNodeType)(sourceNode) === "source") {
                    desired = amount;
                }
                var toTake = Math.min(Math.max(0, desired), remainingAmount);
                if (toTake > 0) {
                    allocations.push({ edge: edge, amount: toTake, isTrigger: false });
                    remainingAmount -= toTake;
                }
                else {
                    (_c = ctx.missedEdges) === null || _c === void 0 ? void 0 : _c.push(edge.id);
                }
            }
            else {
                (_d = ctx.missedEdges) === null || _d === void 0 ? void 0 : _d.push(edge.id);
            }
        }
        return allocations;
    }
    if ((0, utils_1.getNodeType)(sourceNode) === "source") {
        nonModifierEdges.forEach(function (edge) {
            allocations.push({ edge: edge, amount: (0, utils_1.clampInt)(amount), isTrigger: false });
        });
        return allocations;
    }
    if ((0, utils_1.getNodeType)(sourceNode) === "pool") {
        var edgeDesired_1 = nonModifierEdges.map(function (edge) { return (0, utils_1.resolveEdgeValue)(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values())); });
        var targets = nonModifierEdges.map(function (edge, idx) { return ({ edge: edge, desired: edgeDesired_1[idx] }); });
        var allocated_1 = splitProportionally(amount, targets);
        nonModifierEdges.forEach(function (edge) {
            var _a;
            var share = (_a = allocated_1.get(edge.id)) !== null && _a !== void 0 ? _a : 0;
            if (share > 0)
                allocations.push({ edge: edge, amount: share, isTrigger: false });
        });
        return allocations;
    }
    var shares = splitEqually(amount, nonModifierEdges.length);
    nonModifierEdges.forEach(function (edge, idx) {
        var _a;
        var share = (_a = shares[idx]) !== null && _a !== void 0 ? _a : 0;
        if (share > 0)
            allocations.push({ edge: edge, amount: share, isTrigger: false });
    });
    return allocations;
}
function buildSubtreeForEdge(sourceNode, targetNode, edge, amount, priority, ctx, ancestry, path) {
    var _a, _b, _c, _d, _e;
    var targetType = (0, utils_1.getNodeType)(targetNode);
    var incomingAmount = (0, utils_1.clampInt)(amount);
    if (incomingAmount <= 0)
        return null;
    if ((0, utils_1.isModifierEdge)(edge)) {
        return null; // modifier does not create a subtree
    }
    var currentPath = "".concat(path, "/").concat(edge.id);
    var treeNode = {
        id: makeTreeNodeId(sourceNode.id, targetNode.id, edge.id, currentPath),
        sourceId: sourceNode.id,
        targetId: targetNode.id,
        edgeId: edge.id,
        amount: incomingAmount,
        priority: priority,
        skipWithdraw: Boolean(false),
        isTrigger: Boolean((0, utils_1.isTriggerEdge)(edge) || targetType === "trigger"),
        children: [],
        sourceType: (0, utils_1.getNodeType)(sourceNode),
        targetType: targetType,
        edgeBlock: String((_b = (_a = edge.data) === null || _a === void 0 ? void 0 : _a.edgeBlock) !== null && _b !== void 0 ? _b : shared_types_1.EdgeBlock.Resource),
        edgeSubtype: String((_d = (_c = edge.data) === null || _c === void 0 ? void 0 : _c.edgeSubtype) !== null && _d !== void 0 ? _d : shared_types_1.EdgeSubtype.Default),
        path: currentPath,
    };
    treeNode.skipWithdraw = treeNode.isTrigger;
    if (ancestry.includes(targetNode.id)) {
        return treeNode;
    }
    var nextAncestry = __spreadArray(__spreadArray([], ancestry, true), [targetNode.id], false);
    if (targetType === "consumer") {
        treeNode.skipWithdraw = false;
        var limit = (0, utils_1.resolveEdgeValue)(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
        var cappedAmount = Math.min(incomingAmount, Math.max(1, Math.floor(limit)));
        treeNode.amount = cappedAmount;
        return treeNode;
    }
    if (targetType === "delay") {
        return treeNode;
    }
    if (targetType === "end") {
        return treeNode;
    }
    if (targetType === "converter") {
        var outgoingEdges = getOutgoingEdges(ctx, targetNode.id).filter(function (e) { return !(0, utils_1.isModifierEdge)(e) && !(0, utils_1.isTriggerEdge)(e); });
        var childTrees_1 = [];
        for (var _i = 0, outgoingEdges_1 = outgoingEdges; _i < outgoingEdges_1.length; _i++) {
            var outEdge = outgoingEdges_1[_i];
            var outAmount = getConverterOutgoingAmountForEdge(targetNode, edge, outEdge, incomingAmount, ctx);
            if (outAmount > 0) {
                var targetChild = ctx.graph.nodes.get(outEdge.target);
                if (targetChild) {
                    var subtree = buildSubtreeForEdge(targetNode, targetChild, outEdge, outAmount, priority, ctx, nextAncestry, currentPath);
                    if (subtree)
                        childTrees_1.push(subtree);
                }
            }
        }
        var triggerEdges = getOutgoingEdges(ctx, targetNode.id).filter(utils_1.isTriggerEdge);
        for (var _f = 0, triggerEdges_2 = triggerEdges; _f < triggerEdges_2.length; _f++) {
            var trigEdge = triggerEdges_2[_f];
            var targetChild = ctx.graph.nodes.get(trigEdge.target);
            if (targetChild) {
                var subtree = buildSubtreeForEdge(targetNode, targetChild, trigEdge, 1, priority, ctx, nextAncestry, currentPath);
                if (subtree)
                    childTrees_1.push(subtree);
            }
        }
        treeNode.children = childTrees_1;
        return treeNode;
    }
    var outgoingAmount = incomingAmount;
    if (targetType === "trigger") {
        var childTrees_2 = [];
        var triggerEdges = getOutgoingEdges(ctx, targetNode.id).filter(utils_1.isTriggerEdge);
        for (var _g = 0, triggerEdges_3 = triggerEdges; _g < triggerEdges_3.length; _g++) {
            var trigEdge = triggerEdges_3[_g];
            if ((0, utils_1.isProbabilisticEdge)(trigEdge)) {
                var prob = getEdgeWeight(trigEdge);
                if (getRandom(ctx) > prob) {
                    (_e = ctx.missedEdges) === null || _e === void 0 ? void 0 : _e.push(trigEdge.id);
                    continue;
                }
            }
            var targetChild = ctx.graph.nodes.get(trigEdge.target);
            if (targetChild) {
                var subtree = buildSubtreeForEdge(targetNode, targetChild, trigEdge, 1, priority, ctx, nextAncestry, currentPath);
                if (subtree)
                    childTrees_2.push(subtree);
            }
        }
        treeNode.children = childTrees_2;
        return treeNode;
    }
    if (targetType === "source") {
        // A source triggered by a trigger edge evaluates its generation logic immediately!
        var childTrees_3 = buildSourceGenerationTrees(targetNode, priority, ctx, nextAncestry, currentPath);
        treeNode.children = childTrees_3;
        return treeNode;
    }
    var childTrees = buildOutgoingTreesFromNode(targetNode, outgoingAmount, priority, ctx, nextAncestry, currentPath);
    treeNode.children = childTrees;
    return treeNode;
}
function buildOutgoingTreesFromNode(sourceNode, amount, priority, ctx, ancestry, path) {
    var _a;
    var outgoingEdges = getOutgoingEdges(ctx, sourceNode.id);
    if (outgoingEdges.length === 0)
        return [];
    var allocations = buildOutgoingAllocations(sourceNode, amount, ctx, outgoingEdges);
    // Group allocations by edge id and sum amounts
    var edgeAmountMap = new Map();
    for (var _i = 0, allocations_1 = allocations; _i < allocations_1.length; _i++) {
        var alloc = allocations_1[_i];
        var existing = (_a = edgeAmountMap.get(alloc.edge.id)) !== null && _a !== void 0 ? _a : 0;
        edgeAmountMap.set(alloc.edge.id, existing + alloc.amount);
    }
    var trees = [];
    var _loop_1 = function (edgeId, totalAmount) {
        var edge = outgoingEdges.find(function (e) { return e.id === edgeId; });
        if (!edge)
            return "continue";
        var targetNode = ctx.graph.nodes.get(edge.target);
        if (!targetNode)
            return "continue";
        // For consumers, cap the total amount *before* building the subtree
        var finalAmount = totalAmount;
        if ((0, utils_1.getNodeType)(targetNode) === "consumer") {
            var limit = (0, utils_1.resolveEdgeValue)(edge, Array.from(ctx.graph.edges.values()), Array.from(ctx.graph.nodes.values()));
            finalAmount = Math.min(totalAmount, Math.max(1, Math.floor(limit)));
        }
        var subtree = buildSubtreeForEdge(sourceNode, targetNode, edge, finalAmount, priority, ctx, ancestry, path);
        if (subtree)
            trees.push(subtree);
    };
    for (var _b = 0, _c = edgeAmountMap.entries(); _b < _c.length; _b++) {
        var _d = _c[_b], edgeId = _d[0], totalAmount = _d[1];
        _loop_1(edgeId, totalAmount);
    }
    return trees;
}
function buildSourceRoots(node, amount, priority, ctx) {
    if (amount <= 0)
        return [];
    return buildOutgoingTreesFromNode(node, amount, priority, ctx, [node.id], "root:".concat(node.id));
}
function findRootSources(nodes, edges, nodeStates) {
    var _a;
    var incomingByNode = new Map();
    for (var _i = 0, edges_1 = edges; _i < edges_1.length; _i++) {
        var edge = edges_1[_i];
        incomingByNode.set(edge.target, ((_a = incomingByNode.get(edge.target)) !== null && _a !== void 0 ? _a : 0) + 1);
    }
    return nodes.filter(function (node) {
        var _a;
        var type = (0, utils_1.getNodeType)(node);
        if (type === "source")
            return true;
        if (type !== "pool")
            return false;
        if (((_a = incomingByNode.get(node.id)) !== null && _a !== void 0 ? _a : 0) > 0)
            return false;
        var state = nodeStates.get(node.id);
        var value = getPoolStateValue(node, state);
        var outgoing = edges.filter(function (e) { return e.source === node.id && !(0, utils_1.isTriggerEdge)(e) && !(0, utils_1.isModifierEdge)(e); });
        var totalDesired = outgoing.reduce(function (sum, e) { return sum + (0, utils_1.resolveEdgeValue)(e, edges, nodes); }, 0);
        return (totalDesired > 0 && value > 0);
    });
}
function buildTransferTree(targetNode, incomingAmount, ctx, sourceNode, edge, priority, path, ancestry) {
    if (path === void 0) { path = "root"; }
    if (ancestry === void 0) { ancestry = [sourceNode.id]; }
    return buildSubtreeForEdge(sourceNode, targetNode, edge, incomingAmount, priority, ctx, ancestry, path);
}
/**
 * Applies all modifiers (edges with edgeSubtype === 'modifier') to the entire graph.
 * Called once before building transfer trees.
 */
function applyAllModifierEdges(ctx) {
    for (var _i = 0, _a = ctx.graph.nodes.values(); _i < _a.length; _i++) {
        var node = _a[_i];
        var outgoingEdges = getOutgoingEdges(ctx, node.id);
        var modifierEdges = outgoingEdges.filter(utils_1.isModifierEdge);
        for (var _b = 0, modifierEdges_2 = modifierEdges; _b < modifierEdges_2.length; _b++) {
            var edge = modifierEdges_2[_b];
            applyModifierEdge(node, edge, ctx);
        }
    }
}
function buildSourceGenerationTrees(node, priority, ctx, ancestry, path) {
    var _a, _b;
    var trees = [];
    var outgoingEdges = getOutgoingEdges(ctx, node.id);
    var resourceEdges = outgoingEdges.filter(function (e) { return !(0, utils_1.isTriggerEdge)(e) && !(0, utils_1.isModifierEdge)(e); });
    var triggerEdges = outgoingEdges.filter(utils_1.isTriggerEdge);
    for (var _i = 0, resourceEdges_1 = resourceEdges; _i < resourceEdges_1.length; _i++) {
        var edge = resourceEdges_1[_i];
        if ((0, utils_1.isProbabilisticEdge)(edge)) {
            var prob = getEdgeWeight(edge);
            if (getRandom(ctx) > prob) {
                (_a = ctx.missedEdges) === null || _a === void 0 ? void 0 : _a.push(edge.id);
                continue;
            }
        }
        var amount = getEdgeGenerationAmount(node, edge, ctx);
        if (amount > 0) {
            var targetNode = ctx.graph.nodes.get(edge.target);
            if (targetNode) {
                var subtree = buildSubtreeForEdge(node, targetNode, edge, amount, priority, ctx, ancestry, path);
                if (subtree)
                    trees.push(subtree);
            }
        }
    }
    for (var _c = 0, triggerEdges_4 = triggerEdges; _c < triggerEdges_4.length; _c++) {
        var edge = triggerEdges_4[_c];
        if ((0, utils_1.isProbabilisticEdge)(edge)) {
            var prob = getEdgeWeight(edge);
            if (getRandom(ctx) > prob) {
                (_b = ctx.missedEdges) === null || _b === void 0 ? void 0 : _b.push(edge.id);
                continue;
            }
        }
        var targetNode = ctx.graph.nodes.get(edge.target);
        if (targetNode) {
            var subtree = buildSubtreeForEdge(node, targetNode, edge, 1, priority, ctx, ancestry, path);
            if (subtree)
                trees.push(subtree);
        }
    }
    return trees;
}
function buildTransferForest(ctx) {
    var _a, _b, _c, _d, _e;
    applyAllModifierEdges(ctx);
    var trees = [];
    var _loop_2 = function (node) {
        var type = (0, utils_1.getNodeType)(node);
        var state = ctx.nodeStates.get(node.id);
        if (type === "delay") {
            var delayState = state && state.type === "delay" ? state : undefined;
            if (delayState) {
                delayState.buffer.forEach(function (entry) {
                    if (entry.remainingSteps <= 0 && entry.amount > 0) {
                        var amount = (0, utils_1.clampInt)(entry.amount);
                        if (amount > 0) {
                            var sourceTrees = buildSourceRoots(node, amount, 2, ctx);
                            for (var _i = 0, sourceTrees_1 = sourceTrees; _i < sourceTrees_1.length; _i++) {
                                var tree = sourceTrees_1[_i];
                                tree.bufferEntryId = entry.id; // ← carry the entry id
                            }
                            trees.push.apply(trees, sourceTrees);
                        }
                    }
                });
            }
            return "continue";
        }
        if (type === "source") {
            var hasIncomingTrigger = ((_a = ctx.graph.incoming.get(node.id)) !== null && _a !== void 0 ? _a : []).some(function (edgeId) {
                var edge = ctx.graph.edges.get(edgeId);
                return edge ? (0, utils_1.isTriggerEdge)(edge) : false;
            });
            var isEvent = String((_c = (_b = node.data) === null || _b === void 0 ? void 0 : _b.distributionType) !== null && _c !== void 0 ? _c : "temporal").toLowerCase() === "deterministic";
            if (hasIncomingTrigger || isEvent) {
                return "continue";
            }
            var generatedTrees = buildSourceGenerationTrees(node, 0, ctx, [node.id], "root:".concat(node.id));
            trees.push.apply(trees, generatedTrees);
            return "continue";
        }
        if (type === "pool") {
            // Only treat as root if it has no incoming edges.
            var hasIncoming = ((_e = (_d = ctx.graph.incoming.get(node.id)) === null || _d === void 0 ? void 0 : _d.length) !== null && _e !== void 0 ? _e : 0) > 0;
            if (hasIncoming)
                return "continue"; // will be reached via incoming transfer
            var outgoingEdges = getOutgoingEdges(ctx, node.id);
            var currentValue = getPoolStateValue(node, state);
            if (currentValue > 0) {
                var priority = findRootPriorityForPool(node, state, ctx);
                var allocations = buildOutgoingAllocations(node, currentValue, ctx, outgoingEdges);
                for (var _g = 0, allocations_2 = allocations; _g < allocations_2.length; _g++) {
                    var alloc = allocations_2[_g];
                    if (alloc.amount > 0) {
                        var targetNode = ctx.graph.nodes.get(alloc.edge.target);
                        if (targetNode) {
                            var subtree = buildSubtreeForEdge(node, targetNode, alloc.edge, alloc.amount, priority, ctx, [node.id], "root:".concat(node.id));
                            if (subtree)
                                trees.push(subtree);
                        }
                    }
                }
            }
            return "continue";
        }
    };
    for (var _i = 0, _f = ctx.graph.nodes.values(); _i < _f.length; _i++) {
        var node = _f[_i];
        _loop_2(node);
    }
    return trees;
}
function findRootPriorityForPool(node, state, ctx) {
    var outgoingEdges = getOutgoingEdges(ctx, node.id);
    var hasConditional = outgoingEdges.some(utils_1.isConditionalEdge);
    return hasConditional ? 1 : 2;
}
function groupTreesByPriority(trees) {
    var ordered = __spreadArray([], trees, true).sort(function (a, b) {
        return a.priority - b.priority ||
            a.sourceId.localeCompare(b.sourceId) ||
            a.edgeId.localeCompare(b.edgeId);
    });
    var groups = [];
    for (var _i = 0, ordered_1 = ordered; _i < ordered_1.length; _i++) {
        var tree = ordered_1[_i];
        var lastGroup = groups[groups.length - 1];
        if (!lastGroup || lastGroup[0].priority !== tree.priority) {
            groups.push([tree]);
        }
        else {
            lastGroup.push(tree);
        }
    }
    return groups;
}
