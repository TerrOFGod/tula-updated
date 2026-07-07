import { AnimationCallbacks } from "@tula/shared-types";
import { TransferTreeNode } from "./tree-types";

function yieldToPaint(): Promise<void> {
  if (
    typeof window !== "undefined" &&
    typeof window.requestAnimationFrame === "function"
  ) {
    return new Promise((resolve) => window.requestAnimationFrame(() => resolve()));
  }

  return new Promise((resolve) => setTimeout(resolve, 0));
}

function clampAmount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function createUnitId(edgeId: string, index: number): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  return uuid ?? `${edgeId}:${index}:${Date.now()}:${Math.random().toString(36).slice(2)}`;
}

export class TreeAnimator {
  constructor(
    private readonly callbacks: AnimationCallbacks,
    private readonly edgeAnimationMs = 1000,
  ) {}

  async animateTree(tree: TransferTreeNode): Promise<void> {
    const units = clampAmount(tree.amount);
    
    console.log(`[TREE ANIMATOR] animateTree called for edgeId=${tree.edgeId}, units=${units}, isTrigger=${tree.isTrigger}, targetType=${tree.targetType}`);
    
    if (units <= 0) return;

    for (let index = 0; index < units; index += 1) {
      const unitId = createUnitId(tree.edgeId, index);

      // 1) Withdraw first, then yield so the UI paints the new balance
      if (!tree.skipWithdraw) {
        await this.callbacks.withdrawUnit(tree, index);
        await yieldToPaint();
      }

      // 2) Animate exactly one particle
      await this.callbacks.animateEdge(tree.edgeId, unitId);

      // 3) Deposit after the particle arrives, then yield again
      await this.callbacks.depositUnit(tree, index);
      await yieldToPaint();
    }

    // Only after all units of the current edge are done do we process children.
    if (tree.children.length > 0) {
      await Promise.all(tree.children.map((child) => this.animateTree(child)));
    }

    // Finalize only after the whole tree finished animating.
    await this.callbacks.finalizeTree?.(tree);
  }

  async animateForest(trees: TransferTreeNode[]): Promise<void> {
    const CONCURRENCY_LIMIT = 5;
    for (let i = 0; i < trees.length; i += CONCURRENCY_LIMIT) {
      const chunk = trees.slice(i, i + CONCURRENCY_LIMIT);
      await Promise.all(chunk.map((tree) => this.animateTree(tree)));
    }
  }
}
