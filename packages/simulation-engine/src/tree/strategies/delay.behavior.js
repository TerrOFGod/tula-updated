"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DelayBehaviorStrategy = void 0;
var utils_1 = require("../../utils");
var DelayBehaviorStrategy = /** @class */ (function () {
    function DelayBehaviorStrategy() {
    }
    DelayBehaviorStrategy.prototype.withdraw = function (context, nodeId, amount, bufferEntryId) {
        if (!bufferEntryId)
            return;
        var node = context.getNode(nodeId);
        if (!node)
            return;
        var state = context.getNodeState(nodeId);
        if (!state || state.type !== "delay")
            return;
        var entry = state.buffer.find(function (e) { return e.id === bufferEntryId; });
        if (!entry || entry.amount <= 0 || entry.remainingSteps > 0)
            return;
        var delta = (0, utils_1.clampInt)(amount);
        entry.amount -= delta;
        if (entry.amount <= 0) {
            state.buffer = state.buffer.filter(function (e) { return e.id !== bufferEntryId; });
        }
        context.setNodeState(nodeId, state);
        context.commitNodePatch(nodeId, {
            buffer: state.buffer,
            bufferSize: state.buffer.length,
            readyCount: state.buffer.filter(function (e) { return e.remainingSteps <= 0 && e.amount > 0; }).length,
        });
    };
    DelayBehaviorStrategy.prototype.deposit = function (context, nodeId, amount) {
        var _a, _b, _c, _d, _e;
        var node = context.getNode(nodeId);
        if (!node)
            return;
        var delaySteps = typeof ((_a = node.data) === null || _a === void 0 ? void 0 : _a.delaySteps) === "number"
            ? node.data.delaySteps
            : typeof ((_b = node.data) === null || _b === void 0 ? void 0 : _b.delay) === "number"
                ? node.data.delay
                : 1;
        var state = context.getNodeState(nodeId);
        if (!state || state.type !== "delay") {
            state = { type: "delay", buffer: [] };
            context.setNodeState(nodeId, state);
        }
        var delta = (0, utils_1.clampInt)(amount);
        state.buffer.push({
            id: (_e = (_d = (_c = globalThis.crypto) === null || _c === void 0 ? void 0 : _c.randomUUID) === null || _d === void 0 ? void 0 : _d.call(_c)) !== null && _e !== void 0 ? _e : "".concat(Date.now(), "-").concat(Math.random().toString(36).slice(2)),
            amount: delta,
            remainingSteps: Math.max(0, Math.floor(delaySteps)),
        });
        context.setNodeState(nodeId, state);
        context.commitNodePatch(nodeId, {
            buffer: state.buffer,
            bufferSize: state.buffer.length,
            readyCount: state.buffer.filter(function (e) { return e.remainingSteps <= 0 && e.amount > 0; }).length,
        });
    };
    return DelayBehaviorStrategy;
}());
exports.DelayBehaviorStrategy = DelayBehaviorStrategy;
