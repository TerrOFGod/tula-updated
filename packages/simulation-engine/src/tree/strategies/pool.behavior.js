"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PoolBehaviorStrategy = void 0;
var utils_1 = require("../../utils");
var PoolBehaviorStrategy = /** @class */ (function () {
    function PoolBehaviorStrategy() {
    }
    PoolBehaviorStrategy.prototype.withdraw = function (context, nodeId, amount) {
        var _a;
        var node = context.getNode(nodeId);
        if (!node)
            return;
        if (((_a = node.data) === null || _a === void 0 ? void 0 : _a.const) === true)
            return;
        var state = context.getNodeState(nodeId);
        if (!state || state.type !== "pool")
            return;
        var delta = (0, utils_1.clampInt)(amount);
        var nextValue = Math.max(0, state.value - delta);
        state.value = nextValue;
        context.setNodeState(nodeId, state);
        context.commitNodePatch(nodeId, {
            value: nextValue,
            label: String(nextValue),
        });
    };
    PoolBehaviorStrategy.prototype.deposit = function (context, nodeId, amount) {
        var _a;
        var node = context.getNode(nodeId);
        if (!node)
            return;
        if (((_a = node.data) === null || _a === void 0 ? void 0 : _a.const) === true)
            return;
        var state = context.getNodeState(nodeId);
        if (!state || state.type !== "pool")
            return;
        var delta = (0, utils_1.clampInt)(amount);
        var nextValue = Math.max(0, state.value + delta);
        state.value = nextValue;
        context.setNodeState(nodeId, state);
        context.commitNodePatch(nodeId, {
            value: nextValue,
            label: String(nextValue),
        });
    };
    return PoolBehaviorStrategy;
}());
exports.PoolBehaviorStrategy = PoolBehaviorStrategy;
