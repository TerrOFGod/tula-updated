import * as peggy from 'peggy';

export interface Choice {
  text: string;
  target: string;
}

export type ScenarioGraph = Record<string, Choice[]>;

const grammar = `
Start
  = _ states:State* {
      const graph = {};
      for (const s of states) {
        graph[s.name] = s.choices;
      }
      return graph;
    }

State
  = "state" _ name:Identifier _ "{" _ choices:Choice* "}" _ {
      return { name, choices };
    }

Choice
  = "choice" _ "\\"" text:DoubleStringCharacter* "\\"" _ "->" _ target:Identifier _ ";"? _ {
      return { text: text.join(""), target };
    }

DoubleStringCharacter
  = !("\\"" / "\\\\") char:. { return char; }
  / "\\\\" char:. { return char; }

Identifier
  = chars:[a-zA-Z0-9_]+ { return chars.join(""); }

_ "whitespace and comments"
  = ( [ \\t\\n\\r]+ / ("//" / "#") [^\\n]* )*
`;

let parser: peggy.Parser | null = null;

function getParser(): peggy.Parser {
  if (!parser) {
    parser = peggy.generate(grammar);
  }
  return parser;
}

/**
 * Parses dialogue/quest scenario DSL into a directed graph of states and choices.
 * Implements ReDoS protection by limiting string length and using a PEG parser.
 *
 * @param dslText Dialogue scenario script string
 */
export function parseScenario(dslText: string): ScenarioGraph {
  if (!dslText) return {};
  if (dslText.length > 10000) {
    throw new Error("Scenario script exceeds maximum length of 10000 characters.");
  }
  return getParser().parse(dslText);
}
