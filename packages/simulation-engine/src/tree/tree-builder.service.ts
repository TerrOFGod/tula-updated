import { buildTransferForest, groupTreesByPriority } from "./tree-builder";
import { EngineTreeBuildContext, TransferTreeNode } from "./tree-types";

export class TreeBuilderService {
  public buildForest(ctx: EngineTreeBuildContext): TransferTreeNode[] {
    return buildTransferForest(ctx);
  }

  public groupTrees(trees: TransferTreeNode[]): TransferTreeNode[][] {
    return groupTreesByPriority(trees);
  }
}
