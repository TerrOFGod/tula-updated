"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildGraph = buildGraph;
function buildGraph(nodes, edges) {
    var g = {
        nodes: new Map(),
        edges: new Map(),
        outgoing: new Map(),
        incoming: new Map(),
    };
    nodes.forEach(function (n) {
        g.nodes.set(n.id, n);
        g.outgoing.set(n.id, []);
        g.incoming.set(n.id, []);
    });
    edges.forEach(function (e) {
        var _a, _b;
        g.edges.set(e.id, e);
        (_a = g.outgoing.get(e.source)) === null || _a === void 0 ? void 0 : _a.push(e.id);
        (_b = g.incoming.get(e.target)) === null || _b === void 0 ? void 0 : _b.push(e.id);
    });
    return g;
}
