"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EndBehaviorStrategy = void 0;
var EndBehaviorStrategy = /** @class */ (function () {
    function EndBehaviorStrategy() {
    }
    EndBehaviorStrategy.prototype.finalize = function (context, node, events) {
        var _a, _b;
        var endType = String((_b = (_a = node.data) === null || _a === void 0 ? void 0 : _a.endType) !== null && _b !== void 0 ? _b : "draw").toLowerCase();
        var result = endType === "win" || endType === "lose" || endType === "draw"
            ? endType
            : "draw";
        events.push({
            type: "GAME_END",
            nodeId: node.id,
            result: result,
        });
    };
    return EndBehaviorStrategy;
}());
exports.EndBehaviorStrategy = EndBehaviorStrategy;
