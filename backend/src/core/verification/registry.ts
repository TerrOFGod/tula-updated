import { VerificationStrategy } from "./strategies/types";
import { PromelaStrategy } from "./strategies/promela.strategy";
import { SMVStrategy } from "./strategies/smv.strategy";
import { PrismStrategy } from "./strategies/prism.strategy";
import { UppaalStrategy } from "./strategies/uppaal.strategy";

export class VerificationRegistry {
  private static instance: VerificationRegistry;
  private strategies: VerificationStrategy[] = [];

  private constructor() {
    this.strategies.push(new PrismStrategy());
    this.strategies.push(new UppaalStrategy());
    this.strategies.push(new SMVStrategy());
    this.strategies.push(new PromelaStrategy());
  }

  public static getInstance(): VerificationRegistry {
    if (!VerificationRegistry.instance) {
      VerificationRegistry.instance = new VerificationRegistry();
    }
    return VerificationRegistry.instance;
  }

  public getStrategyForFormula(formula: string): VerificationStrategy {
    const strategy = this.strategies.find((s) => s.supports(formula));
    if (!strategy) {
      return this.strategies[this.strategies.length - 1];
    }
    return strategy;
  }
}
