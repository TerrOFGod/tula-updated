import { buildTransferForest, groupTreesByPriority } from "./tree-builder";
import { TreeBuildContext, TransferTreeNode } from "./tree-types";

export class TreeBuilderService {
  public buildForest(ctx: TreeBuildContext): TransferTreeNode[] {
    return buildTransferForest(ctx);
  }

  public groupTrees(trees: TransferTreeNode[]): TransferTreeNode[][] {
    return groupTreesByPriority(trees);
  }
}
