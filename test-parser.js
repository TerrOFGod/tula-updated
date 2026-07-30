"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const spec_lexer_1 = require("./packages/frontend/src/features/abstractions/services/spec-lexer");
const spec_parser_1 = require("./packages/frontend/src/features/abstractions/services/spec-parser");
const code = `Entity Card {
  State {
    Element: Enum(Fire, Water, Earth, Air)
    Attack: Int[1, 10]
    Health: Int[1, 10]
  }  
  Event Play {
    Requires: Player.Mana >= 1
    Effect: Player.Mana -= 1
    P[Board.AddCard(Self)] = 1
  }
  Event Attack {
    Target: Card
    Effect: Target.Health -= Self.Attack
    P[Self.Health -= Target.Attack] = 0.5
  }
}
Entity Player {
  State {
    Health: Int[0, 30]
    Mana: Int[0, 10]
    Deck: List<Card>
    Hand: List<Card>
  }
  Event DrawCard {
    Requires: Deck.Size > 0
    Effect: Hand.Add(Deck.RemoveTop())
  }
  Event StartTurn {
    Effect: Mana = Min(Mana + 1, 10)
    Trigger: DrawCard
  }
}
Rule ElementalAdvantage {
  When: Card(Element: Fire).Attack(Card(Element: Air))
  Effect: Attacker.Attack *= 1.5
}
Rule GameFlow {
  G(Player1.Health > 0 ∧ Player2.Health > 0 U GameOver)
  F(Player1.Health <= 0 ∨ Player2.Health <= 0) -> GameOver
}`;
try {
    const lexer = new spec_lexer_1.SpecLexer(code);
    const tokens = lexer.tokenize();
    console.log("Tokens count:", tokens.length);
    const parser = new spec_parser_1.SpecParser(tokens);
    const ast = parser.parse();
    console.log(JSON.stringify(ast, null, 2));
}
catch (e) {
    console.error(e);
}
