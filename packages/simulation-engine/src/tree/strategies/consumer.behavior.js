"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConsumerBehaviorStrategy = void 0;
var utils_1 = require("../../utils");
var ConsumerBehaviorStrategy = /** @class */ (function () {
    function ConsumerBehaviorStrategy() {
    }
    ConsumerBehaviorStrategy.prototype.deposit = function (context, nodeId, amount, depositContext) {
        var _a;
        var targetPoolId = typeof (depositContext === null || depositContext === void 0 ? void 0 : depositContext.targetPoolId) === "string" &&
            depositContext.targetPoolId.trim().length > 0
            ? depositContext.targetPoolId.trim()
            : undefined;
        if (!targetPoolId)
            return;
        var poolNode = context.getNode(targetPoolId);
        if (!poolNode || (0, utils_1.getNodeType)(poolNode) !== "pool")
            return;
        if (((_a = poolNode.data) === null || _a === void 0 ? void 0 : _a.const) === true)
            return;
        var poolState = context.getNodeState(targetPoolId);
        if (!poolState || poolState.type !== "pool")
            return;
        var delta = (0, utils_1.clampInt)(amount);
        var nextValue = Math.max(0, poolState.value - delta);
        poolState.value = nextValue;
        context.setNodeState(targetPoolId, poolState);
        context.commitNodePatch(targetPoolId, {
            value: nextValue,
            label: String(nextValue),
        });
    };
    return ConsumerBehaviorStrategy;
}());
exports.ConsumerBehaviorStrategy = ConsumerBehaviorStrategy;
