"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateEdgeCondition = evaluateEdgeCondition;
/**
 * Checks whether the condition on the edge is satisfied for the given value.
 * @param edge edge containing conditionOperator and conditionValue.
 * @param value current value (number or string for enum).
 * @param poolType type of source pool ('int', 'enum', 'list').
 */
function evaluateEdgeCondition(edge, value, poolType) {
    var _a, _b, _c, _d, _e;
    if (((_a = edge.data) === null || _a === void 0 ? void 0 : _a.edgeSubtype) !== 'conditional')
        return true; // not conditional - pass through
    var operator = (_c = (_b = edge.data) === null || _b === void 0 ? void 0 : _b.conditionOperator) !== null && _c !== void 0 ? _c : '==';
    var conditionVal = (_e = (_d = edge.data) === null || _d === void 0 ? void 0 : _d.conditionValue) !== null && _e !== void 0 ? _e : '';
    if (poolType === 'int') {
        var numValue = typeof value === 'number' ? value : parseFloat(value);
        var targetNum = parseFloat(conditionVal);
        if (isNaN(numValue) || isNaN(targetNum))
            return false;
        switch (operator) {
            case '==': return numValue === targetNum;
            case '!=': return numValue !== targetNum;
            case '<': return numValue < targetNum;
            case '<=': return numValue <= targetNum;
            case '>': return numValue > targetNum;
            case '>=': return numValue >= targetNum;
            default: return false;
        }
    }
    else if (poolType === 'enum') {
        // For enum condition - exact match with the value from conditionValue
        return String(value) === conditionVal;
    }
    // list is not supported
    return false;
}
