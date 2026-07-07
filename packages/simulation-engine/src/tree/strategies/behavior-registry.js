"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeBehaviorRegistry = void 0;
var pool_behavior_1 = require("./pool.behavior");
var delay_behavior_1 = require("./delay.behavior");
var consumer_behavior_1 = require("./consumer.behavior");
var end_behavior_1 = require("./end.behavior");
var NodeBehaviorRegistry = /** @class */ (function () {
    function NodeBehaviorRegistry() {
        this.behaviors = new Map();
        this.behaviors.set("pool", new pool_behavior_1.PoolBehaviorStrategy());
        this.behaviors.set("delay", new delay_behavior_1.DelayBehaviorStrategy());
        this.behaviors.set("consumer", new consumer_behavior_1.ConsumerBehaviorStrategy());
        this.behaviors.set("end", new end_behavior_1.EndBehaviorStrategy());
    }
    NodeBehaviorRegistry.getInstance = function () {
        if (!NodeBehaviorRegistry.instance) {
            NodeBehaviorRegistry.instance = new NodeBehaviorRegistry();
        }
        return NodeBehaviorRegistry.instance;
    };
    NodeBehaviorRegistry.prototype.getBehavior = function (nodeType) {
        return this.behaviors.get(nodeType.toLowerCase());
    };
    return NodeBehaviorRegistry;
}());
exports.NodeBehaviorRegistry = NodeBehaviorRegistry;
