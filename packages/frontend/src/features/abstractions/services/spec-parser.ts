import { nanoid } from 'nanoid/non-secure';
import { AbstractState, AbstractEvent, AbstractEventEffect, AbstractEventCondition, EntityAbstraction } from '../types';
import { SpecLexer, Token, TokenType } from './spec-lexer';
import { AbstractStateType, BooleanOperator, Operator, Scope, ValueMode } from '@tula/shared-types';

export class SpecParser {
  private tokens: Token[];
  private position: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  public parse(): EntityAbstraction[] {
    const abstractions: EntityAbstraction[] = [];
    while (!this.isAtEnd()) {
      const token = this.peek();
      if (token.type === TokenType.Keyword && token.value === 'Entity') {
        abstractions.push(this.parseEntity());
      } else if (token.type === TokenType.Keyword && token.value === 'Rule') {
        // Skip rule for now or parse it into a global rules entity
        this.parseRule(abstractions);
      } else {
        this.advance(); // Skip unexpected top-level tokens
      }
    }
    this.postProcess(abstractions);
    return abstractions;
  }

  private postProcess(abstractions: EntityAbstraction[]) {
    for (const abs of abstractions) {
      for (const ev of abs.events) {
        // Find implicit target abstraction if not explicitly set
        if (!ev.targetAbstractionName) {
          const targetRefs: string[] = [];
          if (ev.condition?.entityScope === Scope.Target && ev.condition.stateId) {
            targetRefs.push(ev.condition.stateId);
          }
          if (ev.condition?.valueMode === ValueMode.State && ev.condition.valueStateScope === Scope.Target && ev.condition.valueStateId) {
            targetRefs.push(ev.condition.valueStateId);
          }
          ev.effects.forEach(eff => {
            if (eff.targetStateScope === Scope.Target && eff.targetStateId) targetRefs.push(eff.targetStateId);
            if (eff.valueMode === ValueMode.State && eff.valueStateScope === Scope.Target && eff.valueStateId) targetRefs.push(eff.valueStateId);
          });
          
          for (const ref of targetRefs) {
            const foundAbs = abstractions.find(a => a.states.some(s => s.name === ref || s.id === ref));
            if (foundAbs) {
              ev.targetAbstractionName = foundAbs.name;
              break;
            }
          }
        }

        // Helper to resolve state name to ID
        const resolveState = (stateNameOrId: string | undefined, scope: Scope) => {
          if (!stateNameOrId) return stateNameOrId;
          let targetAbs = abs;
          if (scope === Scope.Target && ev.targetAbstractionName) {
            targetAbs = abstractions.find(a => a.name === ev.targetAbstractionName) || abs;
          } else if (scope === Scope.Target) {
            targetAbs = abstractions.find(a => a.states.some(s => s.name === stateNameOrId)) || abs;
          }
          const state = targetAbs.states.find(s => s.name === stateNameOrId || s.id === stateNameOrId);
          return state ? state.id : stateNameOrId;
        };

        // Resolve condition state IDs
        if (ev.condition) {
          ev.condition.stateId = resolveState(ev.condition.stateId, ev.condition.entityScope ?? Scope.Self);
          if (ev.condition.valueMode === ValueMode.State) {
            ev.condition.valueStateId = resolveState(ev.condition.valueStateId, ev.condition.valueStateScope ?? Scope.Self);
          }
        }

        // Resolve effect state IDs
        for (const eff of ev.effects) {
          eff.targetStateId = resolveState(eff.targetStateId, eff.targetStateScope ?? Scope.Self);
          if (eff.valueMode === ValueMode.State) {
            eff.valueStateId = resolveState(eff.valueStateId, eff.valueStateScope ?? Scope.Self);
          }
        }
      }
    }
  }

  private parseEntity(): EntityAbstraction {
    this.consume(TokenType.Keyword, 'Entity');
    const name = this.consume(TokenType.Identifier).value;
    this.consume(TokenType.Symbol, '{');

    const states: AbstractState[] = [];
    const events: AbstractEvent[] = [];

    while (!this.check(TokenType.Symbol, '}')) {
      const token = this.peek();
      if (token.type === TokenType.Keyword && token.value === 'State') {
        states.push(...this.parseStateBlock());
      } else if (token.type === TokenType.Keyword && token.value === 'Event') {
        events.push(this.parseEventBlock());
      } else {
        this.advance(); // Fallback
      }
    }

    this.consume(TokenType.Symbol, '}');

    return {
      id: nanoid(),
      name,
      description: `Parsed from .spec`,
      states,
      events,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  }

  private parseStateBlock(): AbstractState[] {
    this.consume(TokenType.Keyword, 'State');
    this.consume(TokenType.Symbol, '{');
    const states: AbstractState[] = [];

    while (!this.check(TokenType.Symbol, '}')) {
      const name = this.consume(TokenType.Identifier).value;
      this.consume(TokenType.Symbol, ':');
      
      const typeStr = this.consume(TokenType.Keyword).value;
      
      let type: AbstractStateType = AbstractStateType.Int;
      let range: [number, number] | undefined;
      let enumValues: string[] | undefined;
      let listType: string | undefined;

      if (typeStr === 'Int') {
        type = AbstractStateType.Int;
        if (this.match(TokenType.Symbol, '[')) {
          const min = parseFloat(this.consume(TokenType.Number).value);
          this.consume(TokenType.Symbol, ',');
          const max = parseFloat(this.consume(TokenType.Number).value);
          this.consume(TokenType.Symbol, ']');
          range = [min, max];
        }
      } else if (typeStr === 'Enum') {
        type = AbstractStateType.Enum;
        enumValues = [];
        this.consume(TokenType.Symbol, '(');
        while (!this.check(TokenType.Symbol, ')')) {
          enumValues.push(this.consume(TokenType.Identifier).value);
          if (this.match(TokenType.Symbol, ',')) {
            continue;
          }
        }
        this.consume(TokenType.Symbol, ')');
      } else if (typeStr === 'List') {
        type = AbstractStateType.List;
        this.consume(TokenType.Symbol, '<');
        listType = this.consume(TokenType.Identifier).value;
        this.consume(TokenType.Symbol, '>');
      }

      states.push({
        id: nanoid(),
        name,
        type,
        range,
        enumValues,
        listType,
        initialValue: range ? range[0] : 0,
      });
    }
    this.consume(TokenType.Symbol, '}');
    return states;
  }

  private parseEventBlock(): AbstractEvent {
    this.consume(TokenType.Keyword, 'Event');
    const name = this.consume(TokenType.Identifier).value;
    this.consume(TokenType.Symbol, '{');

    let condition: AbstractEventCondition | undefined;
    const effects: AbstractEventEffect[] = [];
    let targetAbstractionName: string | undefined;

    while (!this.check(TokenType.Symbol, '}')) {
      const token = this.peek();
      if (token.type === TokenType.Keyword && token.value === 'Target') {
        this.advance();
        this.consume(TokenType.Symbol, ':');
        targetAbstractionName = this.consume(TokenType.Identifier).value;
      } else if (token.type === TokenType.Keyword && token.value === 'Requires') {
        this.advance();
        this.consume(TokenType.Symbol, ':');
        condition = this.parseCondition();
      } else if (token.type === TokenType.Keyword && token.value === 'Effect') {
        this.advance();
        if (this.peek().type === TokenType.Number) {
          this.advance(); // consume optional number (e.g. 1, 2)
        }
        this.consume(TokenType.Symbol, ':');

        const nextToken = this.peek();
        if (nextToken.type === TokenType.Identifier && nextToken.value === 'P') {
          this.advance(); // consume 'P'
          this.consume(TokenType.Symbol, '[');
          const effect = this.parseEffect(true);
          this.consume(TokenType.Symbol, ']');
          this.consume(TokenType.Symbol, '=');
          const prob = parseFloat(this.consume(TokenType.Number).value);
          effect.probabilistic = true;
          effect.probability = prob;
          effects.push(effect);
        } else {
          effects.push(this.parseEffect(false));
        }
      } else if (token.type === TokenType.Identifier && token.value === 'P') {
        // Fallback for old probabilistic syntax without 'Effect N:'
        this.advance();
        this.consume(TokenType.Symbol, '[');
        const effect = this.parseEffect(true);
        this.consume(TokenType.Symbol, ']');
        this.consume(TokenType.Symbol, '=');
        const prob = parseFloat(this.consume(TokenType.Number).value);
        effect.probabilistic = true;
        effect.probability = prob;
        effects.push(effect);
      } else {
        this.advance();
      }
    }
    this.consume(TokenType.Symbol, '}');

    return {
      id: nanoid(),
      name,
      targetAbstractionName,
      condition,
      effects,
    };
  }

  private parseCondition(): AbstractEventCondition {
    // Basic parser for "Self.Mana >= 1" or "Target.Health < 5"
    let entityScope = Scope.Self;
    let stateName = this.consume(TokenType.Identifier).value;
    
    if (stateName === 'Self' || stateName === 'Target') {
      entityScope = stateName === 'Target' ? Scope.Target : Scope.Self;
      this.consume(TokenType.Symbol, '.');
      stateName = this.consume(TokenType.Identifier).value;
    } else if (stateName === 'Player') { // treat Player as external target abstraction
      entityScope = Scope.Target;
      this.consume(TokenType.Symbol, '.');
      stateName = this.consume(TokenType.Identifier).value;
    }

    const opToken = this.advance();
    let operator = BooleanOperator.Equal;
    if (opToken.value === '>=') operator = BooleanOperator.MoreOrEqual;
    else if (opToken.value === '<=') operator = BooleanOperator.LessOrEqual;
    else if (opToken.value === '>') operator = BooleanOperator.More;
    else if (opToken.value === '<') operator = BooleanOperator.Less;
    else if (opToken.value === '==') operator = BooleanOperator.Equal;
    else if (opToken.value === '!=') operator = BooleanOperator.NotEqual;

    const valToken = this.peek();
    let valueMode = ValueMode.Literal;
    let literalValue = 0;
    let valueStateScope = Scope.Self;
    let valueStateName = '';

    if (valToken.type === TokenType.Number) {
      literalValue = parseFloat(this.advance().value);
    } else {
      valueMode = ValueMode.State;
      let refName = this.consumeIdentifier();
      if (refName === 'Self' || refName === 'Target') {
        valueStateScope = refName === 'Target' ? Scope.Target : Scope.Self;
        this.consume(TokenType.Symbol, '.');
        valueStateName = this.consumeIdentifier();
      } else {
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

  private consumeIdentifier(): string {
    const token = this.peek();
    if (token.type === TokenType.Identifier || token.type === TokenType.Keyword) {
      this.advance();
      return token.value;
    }
    throw new Error(`Expected Identifier at line ${token.line}, but got ${TokenType[token.type]} (${token.value})`);
  }

  private parseEffect(isProbabilistic: boolean = false): AbstractEventEffect {
    // E.g. Target.Health -= Self.Attack
    // or Player.Mana = Min(...)
    
    let targetStateScope = Scope.Self;
    let targetStateName = this.consumeIdentifier();

    if (targetStateName === 'Self' || targetStateName === 'Target') {
      targetStateScope = targetStateName === 'Target' ? Scope.Target : Scope.Self;
      this.consume(TokenType.Symbol, '.');
      targetStateName = this.consumeIdentifier();
    } else if (targetStateName === 'Player') {
      // Player is an external (target) abstraction, not self
      targetStateScope = Scope.Target;
      this.consume(TokenType.Symbol, '.');
      targetStateName = this.consumeIdentifier();
    } else if (targetStateName === 'Board' || targetStateName === 'Hand') {
       targetStateScope = Scope.Self;
       // Skip until we see an operator or closing bracket or another keyword
       while(!this.isAtEnd()) {
         const p = this.peek();
         if (p.type === TokenType.Keyword || p.value === ']' || p.value === '}' || p.value === 'P') {
           break;
         }
         this.advance();
       }
       return {
         id: nanoid(),
         targetStateScope,
         targetStateName,
         targetStateId: targetStateName,
         operator: Operator.Set,
         valueMode: ValueMode.Literal,
         literalValue: 1
       };
    }

    const opToken = this.advance();
    let operator = Operator.Set;
    if (opToken.value === '-=') operator = Operator.Minus;
    else if (opToken.value === '+=') operator = Operator.Plus;
    else if (opToken.value === '*=') operator = Operator.Set; // unsupported natively, fallback
    else if (opToken.value === '=') operator = Operator.Set;

    // RHS
    const valToken = this.peek();
    let valueMode = ValueMode.Literal;
    let literalValue = 0;
    let valueStateScope = Scope.Self;
    let valueStateName = '';

    if (valToken.type === TokenType.Number) {
      literalValue = parseFloat(this.advance().value);
    } else if (valToken.value === 'Min' || valToken.value === 'Max' || valToken.value === 'Rand') {
      // Very basic function skip
      this.advance();
      this.consume(TokenType.Symbol, '(');
      // skip until )
      while(!this.check(TokenType.Symbol, ')')) this.advance();
      this.consume(TokenType.Symbol, ')');
      literalValue = 1; // placeholder
    } else {
      valueMode = ValueMode.State;
      let refName = this.consumeIdentifier();
      if (refName === 'Self' || refName === 'Target') {
        valueStateScope = refName === 'Target' ? Scope.Target : Scope.Self;
        this.consume(TokenType.Symbol, '.');
        valueStateName = this.consumeIdentifier();
      } else if (refName === 'Player') {
        valueStateScope = Scope.Self;
        this.consume(TokenType.Symbol, '.');
        valueStateName = this.consumeIdentifier();
      } else {
        valueStateName = refName;
      }
    }

    return {
      id: nanoid(),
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

  private parseRule(abstractions: EntityAbstraction[]) {
    this.consume(TokenType.Keyword, 'Rule');
    const name = this.consume(TokenType.Identifier).value;
    this.consume(TokenType.Symbol, '{');
    // Just skip rules blocks for now
    let openBrackets = 1;
    while(openBrackets > 0 && !this.isAtEnd()) {
      const t = this.advance();
      if (t.value === '{') openBrackets++;
      if (t.value === '}') openBrackets--;
    }
  }

  private match(type: TokenType, value?: string): boolean {
    if (this.check(type, value)) {
      this.advance();
      return true;
    }
    return false;
  }

  private check(type: TokenType, value?: string): boolean {
    if (this.isAtEnd()) return false;
    const token = this.peek();
    if (token.type !== type) return false;
    if (value !== undefined && token.value !== value) return false;
    return true;
  }

  private consume(type: TokenType, value?: string): Token {
    if (this.check(type, value)) {
      return this.advance();
    }
    throw new Error(`Expected ${type} ${value ? `'${value}'` : ''} at line ${this.peek().line}`);
  }

  private peek(): Token {
    return this.tokens[this.position];
  }

  private advance(): Token {
    if (!this.isAtEnd()) this.position++;
    return this.tokens[this.position - 1];
  }

  private isAtEnd(): boolean {
    return this.peek().type === TokenType.EOF;
  }
}
