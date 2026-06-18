export interface Choice {
  text: string;
  target: string;
}

export type ScenarioGraph = Record<string, Choice[]>;

/**
 * Parses dialogue/quest scenario DSL into a directed graph of states and choices.
 *
 * Example syntax:
 * state Start {
 *   choice "Accept quest" -> Active;
 *   choice "Ignore" -> Start;
 * }
 * state Active {
 *   choice "Finish" -> Reward;
 *   choice "Abandon" -> Failed;
 * }
 */
export function parseScenario(dslText: string): ScenarioGraph {
  const graph: ScenarioGraph = {};
  const lines = dslText.split("\n");

  let currentStateName: string | null = null;

  for (let line of lines) {
    line = line.trim();

    // Skip comments and empty lines
    if (line.startsWith("//") || line.startsWith("#") || line.length === 0) {
      continue;
    }

    // Match "state StateName {"
    const stateStartMatch = line.match(/^state\s+([a-zA-Z0-9_]+)\s*\{/i);
    if (stateStartMatch) {
      currentStateName = stateStartMatch[1];
      graph[currentStateName] = [];
      continue;
    }

    // Match "choice 'Text' -> TargetState;"
    const choiceMatch = line.match(/^choice\s+"([^"]+)"\s*->\s*([a-zA-Z0-9_]+);?/i);
    if (choiceMatch && currentStateName) {
      const text = choiceMatch[1];
      const target = choiceMatch[2];
      graph[currentStateName].push({ text, target });
      continue;
    }

    // Match closing brace "}"
    if (line === "}" || line.startsWith("}")) {
      currentStateName = null;
      continue;
    }
  }

  return graph;
}
