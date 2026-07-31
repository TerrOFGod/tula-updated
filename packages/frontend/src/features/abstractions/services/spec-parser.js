"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecParser = void 0;
var non_secure_1 = require("nanoid/non-secure");
var spec_lexer_1 = require("./spec-lexer");
var shared_types_1 = require("@tula/shared-types");
var SpecParser = /** @class */ (function () {
    function SpecParser(tokens) {
        this.position = 0;
        this.tokens = tokens;
    }
    SpecParser.prototype.parse = function () {
        var abstractions = [];
        while (!this.isAtEnd()) {
            var token = this.peek();
            if (token.type === spec_lexer_1.TokenType.Keyword && token.value === 'Entity') {
                abstractions.push(this.parseEntity());
            }
            else if (token.type === spec_lexer_1.TokenType.Keyword && token.value === 'Rule') {
                // Skip rule for now or parse it into a global rules entity
                this.parseRule(abstractions);
            }
            else {
                this.advance(); // Skip unexpected top-level tokens
            }
        }
        this.postProcess(abstractions);
        return abstractions;
    };
    SpecParser.prototype.postProcess = function (abstractions) {
        var _a, _b, _c, _d, _e, _f;
        var _loop_1 = function (abs) {
            var _loop_2 = function (ev) {
                // Find implicit target abstraction if not explicitly set
                if (!ev.targetAbstractionName) {
                    var targetRefs_2 = [];
                    if (((_a = ev.condition) === null || _a === void 0 ? void 0 : _a.entityScope) === shared_types_1.Scope.Target && ev.condition.stateId) {
                        targetRefs_2.push(ev.condition.stateId);
                    }
                    if (((_b = ev.condition) === null || _b === void 0 ? void 0 : _b.valueMode) === shared_types_1.ValueMode.State && ev.condition.valueStateScope === shared_types_1.Scope.Target && ev.condition.valueStateId) {
                        targetRefs_2.push(ev.condition.valueStateId);
                    }
                    ev.effects.forEach(function (eff) {
                        if (eff.targetStateScope === shared_types_1.Scope.Target && eff.targetStateId)
                            targetRefs_2.push(eff.targetStateId);
                        if (eff.valueMode === shared_types_1.ValueMode.State && eff.valueStateScope === shared_types_1.Scope.Target && eff.valueStateId)
                            targetRefs_2.push(eff.valueStateId);
                    });
                    var _loop_3 = function (ref) {
                        var foundAbs = abstractions.find(function (a) { return a.states.some(function (s) { return s.name === ref || s.id === ref; }); });
                        if (foundAbs) {
                            ev.targetAbstractionName = foundAbs.name;
                            return "break";
                        }
                    };
                    for (var _j = 0, targetRefs_1 = targetRefs_2; _j < targetRefs_1.length; _j++) {
                        var ref = targetRefs_1[_j];
                        var state_1 = _loop_3(ref);
                        if (state_1 === "break")
                            break;
                    }
                }
                // Helper to resolve state name to ID
                var resolveState = function (stateNameOrId, scope) {
                    if (!stateNameOrId)
                        return stateNameOrId;
                    var targetAbs = abs;
                    if (scope === shared_types_1.Scope.Target && ev.targetAbstractionName) {
                        targetAbs = abstractions.find(function (a) { return a.name === ev.targetAbstractionName; }) || abs;
                    }
                    else if (scope === shared_types_1.Scope.Target) {
                        targetAbs = abstractions.find(function (a) { return a.states.some(function (s) { return s.name === stateNameOrId; }); }) || abs;
                    }
                    var state = targetAbs.states.find(function (s) { return s.name === stateNameOrId || s.id === stateNameOrId; });
                    return state ? state.id : stateNameOrId;
                };
                // Resolve condition state IDs
                if (ev.condition) {
                    ev.condition.stateId = resolveState(ev.condition.stateId, (_c = ev.condition.entityScope) !== null && _c !== void 0 ? _c : shared_types_1.Scope.Self);
                    if (ev.condition.valueMode === shared_types_1.ValueMode.State) {
                        ev.condition.valueStateId = resolveState(ev.condition.valueStateId, (_d = ev.condition.valueStateScope) !== null && _d !== void 0 ? _d : shared_types_1.Scope.Self);
                    }
                }
                // Resolve effect state IDs
                for (var _k = 0, _l = ev.effects; _k < _l.length; _k++) {
                    var eff = _l[_k];
                    eff.targetStateId = resolveState(eff.targetStateId, (_e = eff.targetStateScope) !== null && _e !== void 0 ? _e : shared_types_1.Scope.Self);
                    if (eff.valueMode === shared_types_1.ValueMode.State) {
                        eff.valueStateId = resolveState(eff.valueStateId, (_f = eff.valueStateScope) !== null && _f !== void 0 ? _f : shared_types_1.Scope.Self);
                    }
                }
            };
            for (var _g = 0, _h = abs.events; _g < _h.length; _g++) {
                var ev = _h[_g];
                _loop_2(ev);
            }
        };
        for (var _i = 0, abstractions_1 = abstractions; _i < abstractions_1.length; _i++) {
            var abs = abstractions_1[_i];
            _loop_1(abs);
        }
    };
    SpecParser.prototype.parseEntity = function () {
        this.consume(spec_lexer_1.TokenType.Keyword, 'Entity');
        var name = this.consume(spec_lexer_1.TokenType.Identifier).value;
        this.consume(spec_lexer_1.TokenType.Symbol, '{');
        var states = [];
        var events = [];
        while (!this.check(spec_lexer_1.TokenType.Symbol, '}')) {
            var token = this.peek();
            if (token.type === spec_lexer_1.TokenType.Keyword && token.value === 'State') {
                states.push.apply(states, this.parseStateBlock());
            }
            else if (token.type === spec_lexer_1.TokenType.Keyword && token.value === 'Event') {
                events.push(this.parseEventBlock());
            }
            else {
                this.advance(); // Fallback
            }
        }
        this.consume(spec_lexer_1.TokenType.Symbol, '}');
        return {
            id: (0, non_secure_1.nanoid)(),
            name: name,
            description: "Parsed from .spec",
            states: states,
            events: events,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
    };
    SpecParser.prototype.parseStateBlock = function () {
        this.consume(spec_lexer_1.TokenType.Keyword, 'State');
        this.consume(spec_lexer_1.TokenType.Symbol, '{');
        var states = [];
        while (!this.check(spec_lexer_1.TokenType.Symbol, '}')) {
            var name_1 = this.consume(spec_lexer_1.TokenType.Identifier).value;
            this.consume(spec_lexer_1.TokenType.Symbol, ':');
            var typeStr = this.consume(spec_lexer_1.TokenType.Keyword).value;
            var type = shared_types_1.AbstractStateType.Int;
            var range = void 0;
            var enumValues = void 0;
            var listType = void 0;
            if (typeStr === 'Int') {
                type = shared_types_1.AbstractStateType.Int;
                if (this.match(spec_lexer_1.TokenType.Symbol, '[')) {
                    var min = parseFloat(this.consume(spec_lexer_1.TokenType.Number).value);
                    this.consume(spec_lexer_1.TokenType.Symbol, ',');
                    var max = parseFloat(this.consume(spec_lexer_1.TokenType.Number).value);
                    this.consume(spec_lexer_1.TokenType.Symbol, ']');
                    range = [min, max];
                }
            }
            else if (typeStr === 'Enum') {
                type = shared_types_1.AbstractStateType.Enum;
                enumValues = [];
                this.consume(spec_lexer_1.TokenType.Symbol, '(');
                while (!this.check(spec_lexer_1.TokenType.Symbol, ')')) {
                    enumValues.push(this.consume(spec_lexer_1.TokenType.Identifier).value);
                    if (this.match(spec_lexer_1.TokenType.Symbol, ',')) {
                        continue;
                    }
                }
                this.consume(spec_lexer_1.TokenType.Symbol, ')');
            }
            else if (typeStr === 'List') {
                type = shared_types_1.AbstractStateType.List;
                this.consume(spec_lexer_1.TokenType.Symbol, '<');
                listType = this.consume(spec_lexer_1.TokenType.Identifier).value;
                this.consume(spec_lexer_1.TokenType.Symbol, '>');
            }
            states.push({
                id: (0, non_secure_1.nanoid)(),
                name: name_1,
                type: type,
                range: range,
                enumValues: enumValues,
                listType: listType,
                initialValue: range ? range[0] : 0,
            });
        }
        this.consume(spec_lexer_1.TokenType.Symbol, '}');
        return states;
    };
    SpecParser.prototype.parseEventBlock = function () {
        this.consume(spec_lexer_1.TokenType.Keyword, 'Event');
        var name = this.consume(spec_lexer_1.TokenType.Identifier).value;
        this.consume(spec_lexer_1.TokenType.Symbol, '{');
        var condition;
        var effects = [];
        var targetAbstractionName;
        while (!this.check(spec_lexer_1.TokenType.Symbol, '}')) {
            var token = this.peek();
            if (token.type === spec_lexer_1.TokenType.Keyword && token.value === 'Target') {
                this.advance();
                this.consume(spec_lexer_1.TokenType.Symbol, ':');
                targetAbstractionName = this.consume(spec_lexer_1.TokenType.Identifier).value;
            }
            else if (token.type === spec_lexer_1.TokenType.Keyword && token.value === 'Requires') {
                this.advance();
                this.consume(spec_lexer_1.TokenType.Symbol, ':');
                condition = this.parseCondition();
            }
            else if (token.type === spec_lexer_1.TokenType.Keyword && token.value === 'Effect') {
                this.advance();
                if (this.peek().type === spec_lexer_1.TokenType.Number) {
                    this.advance(); // consume optional number (e.g. 1, 2)
                }
                this.consume(spec_lexer_1.TokenType.Symbol, ':');
                var nextToken = this.peek();
                if (nextToken.type === spec_lexer_1.TokenType.Identifier && nextToken.value === 'P') {
                    this.advance(); // consume 'P'
                    this.consume(spec_lexer_1.TokenType.Symbol, '[');
                    var effect = this.parseEffect(true);
                    this.consume(spec_lexer_1.TokenType.Symbol, ']');
                    this.consume(spec_lexer_1.TokenType.Symbol, '=');
                    var prob = parseFloat(this.consume(spec_lexer_1.TokenType.Number).value);
                    effect.probabilistic = true;
                    effect.probability = prob;
                    effects.push(effect);
                }
                else {
                    effects.push(this.parseEffect(false));
                }
            }
            else if (token.type === spec_lexer_1.TokenType.Identifier && token.value === 'P') {
                // Fallback for old probabilistic syntax without 'Effect N:'
                this.advance();
                this.consume(spec_lexer_1.TokenType.Symbol, '[');
                var effect = this.parseEffect(true);
                this.consume(spec_lexer_1.TokenType.Symbol, ']');
                this.consume(spec_lexer_1.TokenType.Symbol, '=');
                var prob = parseFloat(this.consume(spec_lexer_1.TokenType.Number).value);
                effect.probabilistic = true;
                effect.probability = prob;
                effects.push(effect);
            }
            else {
                this.advance();
            }
        }
        this.consume(spec_lexer_1.TokenType.Symbol, '}');
        return {
            id: (0, non_secure_1.nanoid)(),
            name: name,
            targetAbstractionName: targetAbstractionName,
            condition: condition,
            effects: effects,
        };
    };
    SpecParser.prototype.parseCondition = function () {
        // Basic parser for "Self.Mana >= 1" or "Target.Health < 5"
        var entityScope = shared_types_1.Scope.Self;
        var stateName = this.consume(spec_lexer_1.TokenType.Identifier).value;
        if (stateName === 'Self' || stateName === 'Target') {
            entityScope = stateName === 'Target' ? shared_types_1.Scope.Target : shared_types_1.Scope.Self;
            this.consume(spec_lexer_1.TokenType.Symbol, '.');
            stateName = this.consume(spec_lexer_1.TokenType.Identifier).value;
        }
        else if (stateName === 'Player') { // treat Player as external target abstraction
            entityScope = shared_types_1.Scope.Target;
            this.consume(spec_lexer_1.TokenType.Symbol, '.');
            stateName = this.consume(spec_lexer_1.TokenType.Identifier).value;
        }
        var opToken = this.advance();
        var operator = shared_types_1.BooleanOperator.Equal;
        if (opToken.value === '>=')
            operator = shared_types_1.BooleanOperator.MoreOrEqual;
        else if (opToken.value === '<=')
            operator = shared_types_1.BooleanOperator.LessOrEqual;
        else if (opToken.value === '>')
            operator = shared_types_1.BooleanOperator.More;
        else if (opToken.value === '<')
            operator = shared_types_1.BooleanOperator.Less;
        else if (opToken.value === '==')
            operator = shared_types_1.BooleanOperator.Equal;
        else if (opToken.value === '!=')
            operator = shared_types_1.BooleanOperator.NotEqual;
        var valToken = this.peek();
        var valueMode = shared_types_1.ValueMode.Literal;
        var literalValue = 0;
        var valueStateScope = shared_types_1.Scope.Self;
        var valueStateName = '';
        if (valToken.type === spec_lexer_1.TokenType.Number) {
            literalValue = parseFloat(this.advance().value);
        }
        else {
            valueMode = shared_types_1.ValueMode.State;
            var refName = this.consumeIdentifier();
            if (refName === 'Self' || refName === 'Target') {
                valueStateScope = refName === 'Target' ? shared_types_1.Scope.Target : shared_types_1.Scope.Self;
                this.consume(spec_lexer_1.TokenType.Symbol, '.');
                valueStateName = this.consumeIdentifier();
            }
            else {
                valueStateName = refName;
            }
        }
        return {
            entityScope: entityScope,
            // For conditions stateId is supposed to be resolved later, we pass the name indirectly or resolve in graph builder
            // we'll patch the AST later or use stateId as the name to be resolved
            stateId: stateName,
            operator: operator,
            valueMode: valueMode,
            literalValue: literalValue,
            valueStateScope: valueStateScope,
            // valueStateId will hold the name for now
            valueStateId: valueStateName,
        };
    };
    SpecParser.prototype.consumeIdentifier = function () {
        var token = this.peek();
        if (token.type === spec_lexer_1.TokenType.Identifier || token.type === spec_lexer_1.TokenType.Keyword) {
            this.advance();
            return token.value;
        }
        throw new Error("Expected Identifier at line ".concat(token.line, ", but got ").concat(spec_lexer_1.TokenType[token.type], " (").concat(token.value, ")"));
    };
    SpecParser.prototype.parseEffect = function (isProbabilistic) {
        // E.g. Target.Health -= Self.Attack
        // or Player.Mana = Min(...)
        if (isProbabilistic === void 0) { isProbabilistic = false; }
        var targetStateScope = shared_types_1.Scope.Self;
        var targetStateName = this.consumeIdentifier();
        if (targetStateName === 'Self' || targetStateName === 'Target') {
            targetStateScope = targetStateName === 'Target' ? shared_types_1.Scope.Target : shared_types_1.Scope.Self;
            this.consume(spec_lexer_1.TokenType.Symbol, '.');
            targetStateName = this.consumeIdentifier();
        }
        else if (targetStateName === 'Player') {
            // Player is an external (target) abstraction, not self
            targetStateScope = shared_types_1.Scope.Target;
            this.consume(spec_lexer_1.TokenType.Symbol, '.');
            targetStateName = this.consumeIdentifier();
        }
        else if (targetStateName === 'Board' || targetStateName === 'Hand') {
            targetStateScope = shared_types_1.Scope.Self;
            // Skip until we see an operator or closing bracket or another keyword
            while (!this.isAtEnd()) {
                var p = this.peek();
                if (p.type === spec_lexer_1.TokenType.Keyword || p.value === ']' || p.value === '}' || p.value === 'P') {
                    break;
                }
                this.advance();
            }
            return {
                id: (0, non_secure_1.nanoid)(),
                targetStateScope: targetStateScope,
                targetStateName: targetStateName,
                targetStateId: targetStateName,
                operator: shared_types_1.Operator.Set,
                valueMode: shared_types_1.ValueMode.Literal,
                literalValue: 1
            };
        }
        var opToken = this.advance();
        var operator = shared_types_1.Operator.Set;
        if (opToken.value === '-=')
            operator = shared_types_1.Operator.Minus;
        else if (opToken.value === '+=')
            operator = shared_types_1.Operator.Plus;
        else if (opToken.value === '*=')
            operator = shared_types_1.Operator.Set; // unsupported natively, fallback
        else if (opToken.value === '=')
            operator = shared_types_1.Operator.Set;
        // RHS
        var valToken = this.peek();
        var valueMode = shared_types_1.ValueMode.Literal;
        var literalValue = 0;
        var valueStateScope = shared_types_1.Scope.Self;
        var valueStateName = '';
        if (valToken.type === spec_lexer_1.TokenType.Number) {
            literalValue = parseFloat(this.advance().value);
        }
        else if (valToken.value === 'Min' || valToken.value === 'Max' || valToken.value === 'Rand') {
            // Very basic function skip
            this.advance();
            this.consume(spec_lexer_1.TokenType.Symbol, '(');
            // skip until )
            while (!this.check(spec_lexer_1.TokenType.Symbol, ')'))
                this.advance();
            this.consume(spec_lexer_1.TokenType.Symbol, ')');
            literalValue = 1; // placeholder
        }
        else {
            valueMode = shared_types_1.ValueMode.State;
            var refName = this.consumeIdentifier();
            if (refName === 'Self' || refName === 'Target') {
                valueStateScope = refName === 'Target' ? shared_types_1.Scope.Target : shared_types_1.Scope.Self;
                this.consume(spec_lexer_1.TokenType.Symbol, '.');
                valueStateName = this.consumeIdentifier();
            }
            else if (refName === 'Player') {
                valueStateScope = shared_types_1.Scope.Self;
                this.consume(spec_lexer_1.TokenType.Symbol, '.');
                valueStateName = this.consumeIdentifier();
            }
            else {
                valueStateName = refName;
            }
        }
        return {
            id: (0, non_secure_1.nanoid)(),
            targetStateScope: targetStateScope,
            targetStateName: targetStateName,
            targetStateId: targetStateName, // temporarily storing name in ID for late binding
            operator: operator,
            valueMode: valueMode,
            literalValue: literalValue,
            valueStateScope: valueStateScope,
            valueStateName: valueStateName,
            valueStateId: valueStateName,
        };
    };
    SpecParser.prototype.parseRule = function (abstractions) {
        this.consume(spec_lexer_1.TokenType.Keyword, 'Rule');
        var name = this.consume(spec_lexer_1.TokenType.Identifier).value;
        this.consume(spec_lexer_1.TokenType.Symbol, '{');
        // Just skip rules blocks for now
        var openBrackets = 1;
        while (openBrackets > 0 && !this.isAtEnd()) {
            var t = this.advance();
            if (t.value === '{')
                openBrackets++;
            if (t.value === '}')
                openBrackets--;
        }
    };
    SpecParser.prototype.match = function (type, value) {
        if (this.check(type, value)) {
            this.advance();
            return true;
        }
        return false;
    };
    SpecParser.prototype.check = function (type, value) {
        if (this.isAtEnd())
            return false;
        var token = this.peek();
        if (token.type !== type)
            return false;
        if (value !== undefined && token.value !== value)
            return false;
        return true;
    };
    SpecParser.prototype.consume = function (type, value) {
        if (this.check(type, value)) {
            return this.advance();
        }
        throw new Error("Expected ".concat(type, " ").concat(value ? "'".concat(value, "'") : '', " at line ").concat(this.peek().line));
    };
    SpecParser.prototype.peek = function () {
        return this.tokens[this.position];
    };
    SpecParser.prototype.advance = function () {
        if (!this.isAtEnd())
            this.position++;
        return this.tokens[this.position - 1];
    };
    SpecParser.prototype.isAtEnd = function () {
        return this.peek().type === spec_lexer_1.TokenType.EOF;
    };
    return SpecParser;
}());
exports.SpecParser = SpecParser;
