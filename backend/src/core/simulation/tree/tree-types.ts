export * from "shared";
import { SimGraph } from "../core/graph";
import { TreeBuildContext as SharedTreeBuildContext } from "shared";
export interface TreeBuildContext extends Omit<SharedTreeBuildContext, 'graph'> {
  graph: SimGraph;
}