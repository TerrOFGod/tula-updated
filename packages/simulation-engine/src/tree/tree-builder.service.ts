import { PendingTransferTask } from "@tula/shared-types";
import { generateRootTasks, groupTreesByPriority, processWaveTask } from "./tree-builder";
import { EngineTreeBuildContext, TransferTreeNode } from "./tree-types";

export class TreeBuilderService {
  public generateRootTasks(ctx: EngineTreeBuildContext): PendingTransferTask[] {
    return generateRootTasks(ctx);
  }

  public processWaveTask(task: PendingTransferTask, ctx: EngineTreeBuildContext): { treeNode: TransferTreeNode | null, nextTasks: PendingTransferTask[] } {
    return processWaveTask(task, ctx);
  }

  public groupTrees(trees: TransferTreeNode[]): TransferTreeNode[][] {
    return groupTreesByPriority(trees);
  }
}
