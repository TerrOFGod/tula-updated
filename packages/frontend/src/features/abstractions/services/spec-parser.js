"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecParser = void 0;
const non_secure_1 = require("nanoid/non-secure");
const spec_lexer_1 = require("./spec-lexer");
const shared_types_1 = require("@tula/shared-types");
class SpecParser {
    constructor(tokens) {
        this.position = 0;
        this.tokens = tokens;
    }
    parse() {
        const abstractions = [];
        while (!this.isAtEnd()) {
            const token = this.peek();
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
        return abstractions;
    }
    parseEntity() {
        this.consume(spec_lexer_1.TokenType.Keyword, 'Entity');
        const name = this.consume(spec_lexer_1.TokenType.Identifier).value;
        this.consume(spec_lexer_1.TokenType.Symbol, '{');
        const states = [];
        const events = [];
        while (!this.check(spec_lexer_1.TokenType.Symbol, '}')) {
            const token = this.peek();
            if (token.type === spec_lexer_1.TokenType.Keyword && token.value === 'State') {
                states.push(...this.parseStateBlock());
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
            name,
            description: `Parsed from .spec`,
            states,
            events,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
    }
    parseStateBlock() {
        this.consume(spec_lexer_1.TokenType.Keyword, 'State');
        this.consume(spec_lexer_1.TokenType.Symbol, '{');
        const states = [];
        while (!this.check(spec_lexer_1.TokenType.Symbol, '}')) {
            const name = this.consume(spec_lexer_1.TokenType.Identifier).value;
            this.consume(spec_lexer_1.TokenType.Symbol, ':');
            const typeStr = this.consume(spec_lexer_1.TokenType.Keyword).value;
            let type = shared_types_1.AbstractStateType.Int;
            let range;
            let enumValues;
            let listType;
            if (typeStr === 'Int') {
                type = shared_types_1.AbstractStateType.Int;
                if (this.match(spec_lexer_1.TokenType.Symbol, '[')) {
                    const min = parseFloat(this.consume(spec_lexer_1.TokenType.Number).value);
                    this.consume(spec_lexer_1.TokenType.Symbol, ',');
                    const max = parseFloat(this.consume(spec_lexer_1.TokenType.Number).value);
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
                name,
                type,
                range,
                enumValues,
                listType,
                initialValue: range ? range[0] : 0,
            });
        }
        this.consume(spec_lexer_1.TokenType.Symbol, '}');
        return states;
    }
    parseEventBlock() {
        this.consume(spec_lexer_1.TokenType.Keyword, 'Event');
        const name = this.consume(spec_lexer_1.TokenType.Identifier).value;
        this.consume(spec_lexer_1.TokenType.Symbol, '{');
        let condition;
        const effects = [];
        let targetAbstractionName;
        while (!this.check(spec_lexer_1.TokenType.Symbol, '}')) {
            const token = this.peek();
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
                this.consume(spec_lexer_1.TokenType.Symbol, ':');
                effects.push(this.parseEffect(false));
            }
            else if (token.type === spec_lexer_1.TokenType.Identifier && token.value === 'P') {
                this.advance();
                this.consume(spec_lexer_1.TokenType.Symbol, '[');
                const effect = this.parseEffect(true);
                this.consume(spec_lexer_1.TokenType.Symbol, ']');
                this.consume(spec_lexer_1.TokenType.Symbol, '=');
                const prob = parseFloat(this.consume(spec_lexer_1.TokenType.Number).value);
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
            name,
            targetAbstractionName,
            condition,
            effects,
        };
    }
    parseCondition() {
        // Basic parser for "Self.Mana >= 1" or "Target.Health < 5"
        let entityScope = shared_types_1.Scope.Self;
        let stateName = this.consume(spec_lexer_1.TokenType.Identifier).value;
        if (stateName === 'Self' || stateName === 'Target') {
            entityScope = stateName === 'Target' ? shared_types_1.Scope.Target : shared_types_1.Scope.Self;
            this.consume(spec_lexer_1.TokenType.Symbol, '.');
            stateName = this.consume(spec_lexer_1.TokenType.Identifier).value;
        }
        else if (stateName === 'Player') { // heuristic for global entities acting like Self
            entityScope = shared_types_1.Scope.Self;
            this.consume(spec_lexer_1.TokenType.Symbol, '.');
            stateName = this.consume(spec_lexer_1.TokenType.Identifier).value;
        }
        const opToken = this.advance();
        let operator = shared_types_1.BooleanOperator.Equal;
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
        const valToken = this.peek();
        let valueMode = shared_types_1.ValueMode.Literal;
        let literalValue = 0;
        let valueStateScope = shared_types_1.Scope.Self;
        let valueStateName = '';
        if (valToken.type === spec_lexer_1.TokenType.Number) {
            literalValue = parseFloat(this.advance().value);
        }
        else {
            valueMode = shared_types_1.ValueMode.State;
            let refName = this.consumeIdentifier();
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
            entityScope,
            // For conditions stateId is supposed to be resolved later, we pass the name indirectly or resolve in graph builder
            // we'll patch the AST later or use stateId as the name to be resolved
            stateId: stateName,
            operator,
            valueMode,
            literalValue,
            valueStateScope,
            // valueStateId will hold the name for now
            valueStateId: valueStateName,
        };
    }
    consumeIdentifier() {
        const token = this.peek();
        if (token.type === spec_lexer_1.TokenType.Identifier || token.type === spec_lexer_1.TokenType.Keyword) {
            this.advance();
            return token.value;
        }
        throw new Error(`Expected Identifier at line ${token.line}, but got ${spec_lexer_1.TokenType[token.type]} (${token.value})`);
    }
    parseEffect(isProbabilistic = false) {
        // E.g. Target.Health -= Self.Attack
        // or Player.Mana = Min(...)
        let targetStateScope = shared_types_1.Scope.Self;
        let targetStateName = this.consumeIdentifier();
        if (targetStateName === 'Self' || targetStateName === 'Target') {
            targetStateScope = targetStateName === 'Target' ? shared_types_1.Scope.Target : shared_types_1.Scope.Self;
            this.consume(spec_lexer_1.TokenType.Symbol, '.');
            targetStateName = this.consumeIdentifier();
        }
        else if (targetStateName === 'Player') {
            targetStateScope = shared_types_1.Scope.Self;
            this.consume(spec_lexer_1.TokenType.Symbol, '.');
            targetStateName = this.consumeIdentifier();
        }
        else if (targetStateName === 'Board' || targetStateName === 'Hand') {
            targetStateScope = shared_types_1.Scope.Self;
            // Skip until we see an operator or closing bracket or another keyword
            while (!this.isAtEnd()) {
                const p = this.peek();
                if (p.type === spec_lexer_1.TokenType.Keyword || p.value === ']' || p.value === '}' || p.value === 'P') {
                    break;
                }
                this.advance();
            }
            return {
                id: (0, non_secure_1.nanoid)(),
                targetStateScope,
                targetStateName,
                targetStateId: targetStateName,
                operator: shared_types_1.Operator.Set,
                valueMode: shared_types_1.ValueMode.Literal,
                literalValue: 1
            };
        }
        const opToken = this.advance();
        let operator = shared_types_1.Operator.Set;
        if (opToken.value === '-=')
            operator = shared_types_1.Operator.Minus;
        else if (opToken.value === '+=')
            operator = shared_types_1.Operator.Plus;
        else if (opToken.value === '*=')
            operator = shared_types_1.Operator.Set; // unsupported natively, fallback
        else if (opToken.value === '=')
            operator = shared_types_1.Operator.Set;
        // RHS
        const valToken = this.peek();
        let valueMode = shared_types_1.ValueMode.Literal;
        let literalValue = 0;
        let valueStateScope = shared_types_1.Scope.Self;
        let valueStateName = '';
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
            let refName = this.consumeIdentifier();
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
            targetStateScope,
            targetStateName,
            targetStateId: targetStateName, // temporarily storing name in ID for late binding
            operator,
            valueMode,
            literalValue,
            valueStateScope,
            valueStateName,
            valueStateId: valueStateName,
        };
    }
    parseRule(abstractions) {
        this.consume(spec_lexer_1.TokenType.Keyword, 'Rule');
        const name = this.consume(spec_lexer_1.TokenType.Identifier).value;
        this.consume(spec_lexer_1.TokenType.Symbol, '{');
        // Just skip rules blocks for now
        let openBrackets = 1;
        while (openBrackets > 0 && !this.isAtEnd()) {
            const t = this.advance();
            if (t.value === '{')
                openBrackets++;
            if (t.value === '}')
                openBrackets--;
        }
    }
    match(type, value) {
        if (this.check(type, value)) {
            this.advance();
            return true;
        }
        return false;
    }
    check(type, value) {
        if (this.isAtEnd())
            return false;
        const token = this.peek();
        if (token.type !== type)
            return false;
        if (value !== undefined && token.value !== value)
            return false;
        return true;
    }
    consume(type, value) {
        if (this.check(type, value)) {
            return this.advance();
        }
        throw new Error(`Expected ${type} ${value ? `'${value}'` : ''} at line ${this.peek().line}`);
    }
    peek() {
        return this.tokens[this.position];
    }
    advance() {
        if (!this.isAtEnd())
            this.position++;
        return this.tokens[this.position - 1];
    }
    isAtEnd() {
        return this.peek().type === spec_lexer_1.TokenType.EOF;
    }
}
exports.SpecParser = SpecParser;
