import { agents, initial, owners, fromCompactSpec, CompactSpec } from './stack';
import { localOutcomes, rng, Local } from './model';

/** One reproducible illustrative trajectory, not an estimate or certificate. */
export function traceCompact(spec: CompactSpec, seed: number) {
  const c = fromCompactSpec(spec);
  const a = agents(c), random = rng(seed), K = spec.economy.horizon;
  let state = initial(c);
  const production = a.map(() => 0), strand = a.map(() => 0);
  const snapshot = (tick: number, charging: string[], gained: number[]) => ({
    tick, charging,
    agents: a.map((agent, i) => ({ ...agent, mode: state[i][0], distance: state[i][1], battery: state[i][2], production: production[i], strand: strand[i], gained: gained[i] })),
  });
  const frames = [snapshot(0, [], a.map(() => 0))];
  for (let t = 0; t < K; t++) {
    const selected = owners(c, state, random), selectedSet = new Set(selected), next: Local[] = [], gained: number[] = [];
    for (let i = 0; i < a.length; i++) {
      const branches = localOutcomes(a[i].c, state[i], c.theta, selectedSet.has(i));
      const draw = random();
      let cumulative = 0, outcome = branches[branches.length - 1];
      for (const b of branches) { cumulative += b.probability; if (draw < cumulative) { outcome = b; break; } }
      next.push(outcome.next); gained.push(outcome.production);
      production[i] += outcome.production; strand[i] += Number(state[i][0] === 'strand');
    }
    state = next;
    frames.push(snapshot(t + 1, selected.map(i => a[i].id), gained));
  }
  const D = [0, 0, 0];
  a.forEach((agent, i) => D[agent.c] += production[i]);
  return { status: 'TRACE' as const, seed, K, frames, totals: { D, S: strand.reduce((x, y) => x + y, 0) }, note: 'One trajectory; charging records the preceding transition.' };
}
