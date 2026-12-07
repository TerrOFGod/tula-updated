import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Graph } from '../../../database/entities/graph.entity';
import { SimNodeEntity } from '../../../database/entities/sim-node.entity';
import { SimEdgeEntity } from '../../../database/entities/sim-edge.entity';
import { GraphCommitEntity } from '../../../database/entities/graph-commit.entity';
import { GraphNodeDto, GraphEdgeDto } from '../api/dto/graphs.dto';

@Injectable()
export class GraphRepository {
  constructor(
    @InjectRepository(Graph) private readonly graphRepo: Repository<Graph>,
    @InjectRepository(SimNodeEntity) private readonly nodeRepo: Repository<SimNodeEntity>,
    @InjectRepository(SimEdgeEntity) private readonly edgeRepo: Repository<SimEdgeEntity>,
    @InjectRepository(GraphCommitEntity) private readonly commitRepo: Repository<GraphCommitEntity>,
  ) {}

  async create(userId: string, title?: string, description?: string): Promise<Graph> {
    const graph = this.graphRepo.create({
      title: title || 'Untitled Graph',
      description,
      user: { id: userId },
    });
    return this.graphRepo.save(graph);
  }

  async findAllForUser(userId: string): Promise<Graph[]> {
    return this.graphRepo.find({
      where: { user: { id: userId } },
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Graph | null> {
    return this.graphRepo.findOne({
      where: { id, user: { id: userId } },
      relations: { nodes: true, edges: true },
      relationLoadStrategy: 'query',
    });
  }

  async existsForUser(id: string, userId: string): Promise<boolean> {
    return this.graphRepo.existsBy({ id, user: { id: userId } });
  }

  async findOneMeta(id: string, userId: string): Promise<Graph | null> {
    return this.graphRepo.findOne({
      where: { id, user: { id: userId } },
    });
  }

  async saveGraph(graph: Graph): Promise<Graph> {
    return this.graphRepo.save(graph);
  }

  async deleteForUser(id: string, userId: string): Promise<boolean> {
    const res = await this.graphRepo.delete({ id, user: { id: userId } });
    return (res.affected ?? 0) > 0;
  }

  async updateGraphElements(id: string, nodesData: GraphNodeDto[], edgesData: GraphEdgeDto[], parametersData?: any[], abstractionsData?: any[]) {
    await this.graphRepo.manager.transaction(async (manager) => {
      const [existingNodes, existingEdges] = await Promise.all([
        manager.find(SimNodeEntity, { where: { graph: { id } } }),
        manager.find(SimEdgeEntity, { where: { graph: { id } } }),
      ]);

      const inputNodeMap = new Map<string, GraphNodeDto>();
      for (let i = 0; i < nodesData.length; i++) {
        inputNodeMap.set(nodesData[i].id, nodesData[i]);
      }
      const existingNodeIds = new Set<string>();
      const nodeIdsToDelete: string[] = [];
      const dirtyNodes: SimNodeEntity[] = [];

      for (let i = 0; i < existingNodes.length; i++) {
        const dbNode = existingNodes[i];
        existingNodeIds.add(dbNode.nodeId);
        const inputNode = inputNodeMap.get(dbNode.nodeId);
        if (!inputNode) {
          nodeIdsToDelete.push(dbNode.id);
        } else {
          const nextData = inputNode.position
            ? { ...(inputNode.data || {}), position: inputNode.position }
            : (inputNode.data || {});
          if (
            dbNode.type !== inputNode.type ||
            JSON.stringify(dbNode.data) !== JSON.stringify(nextData)
          ) {
            dbNode.type = inputNode.type;
            dbNode.data = nextData;
            dirtyNodes.push(dbNode);
          }
        }
      }

      const newDbNodes: Partial<SimNodeEntity>[] = [];
      for (let i = 0; i < nodesData.length; i++) {
        const n = nodesData[i];
        if (!existingNodeIds.has(n.id)) {
          const nodeData = n.position
            ? { ...(n.data || {}), position: n.position }
            : (n.data || {});
          newDbNodes.push({
            nodeId: n.id,
            type: n.type,
            data: nodeData,
            graph: { id } as Graph,
          });
        }
      }

      const inputEdgeMap = new Map<string, GraphEdgeDto>();
      for (let i = 0; i < edgesData.length; i++) {
        inputEdgeMap.set(edgesData[i].id, edgesData[i]);
      }
      const existingEdgeIds = new Set<string>();
      const edgeIdsToDelete: string[] = [];
      const dirtyEdges: SimEdgeEntity[] = [];

      for (let i = 0; i < existingEdges.length; i++) {
        const dbEdge = existingEdges[i];
        existingEdgeIds.add(dbEdge.edgeId);
        const inputEdge = inputEdgeMap.get(dbEdge.edgeId);
        if (!inputEdge) {
          edgeIdsToDelete.push(dbEdge.id);
        } else {
          const nextData = inputEdge.data || {};
          if (
            dbEdge.sourceNodeId !== inputEdge.source ||
            dbEdge.targetNodeId !== inputEdge.target ||
            JSON.stringify(dbEdge.data) !== JSON.stringify(nextData)
          ) {
            dbEdge.sourceNodeId = inputEdge.source;
            dbEdge.targetNodeId = inputEdge.target;
            dbEdge.data = nextData;
            dirtyEdges.push(dbEdge);
          }
        }
      }

      const newDbEdges: Partial<SimEdgeEntity>[] = [];
      for (let i = 0; i < edgesData.length; i++) {
        const e = edgesData[i];
        if (!existingEdgeIds.has(e.id)) {
          newDbEdges.push({
            edgeId: e.id,
            sourceNodeId: e.source,
            targetNodeId: e.target,
            data: e.data || {},
            graph: { id } as Graph,
          });
        }
      }

      if (nodeIdsToDelete.length > 0) {
        await manager.delete(SimNodeEntity, nodeIdsToDelete);
      }
      if (edgeIdsToDelete.length > 0) {
        await manager.delete(SimEdgeEntity, edgeIdsToDelete);
      }
      if (dirtyNodes.length > 0) {
        await manager.save(SimNodeEntity, dirtyNodes);
      }
      if (dirtyEdges.length > 0) {
        await manager.save(SimEdgeEntity, dirtyEdges);
      }
      if (newDbNodes.length > 0) {
        await manager.insert(SimNodeEntity, newDbNodes);
      }
      if (newDbEdges.length > 0) {
        await manager.insert(SimEdgeEntity, newDbEdges);
      }

      const updateData: any = { updatedAt: new Date() };
      if (parametersData !== undefined) updateData.parameters = parametersData;
      if (abstractionsData !== undefined) updateData.abstractions = abstractionsData;
      await manager.update(Graph, id, updateData);
    });
  }

  async removeGraph(graph: Graph): Promise<void> {
    await this.graphRepo.remove(graph);
  }

  async createCommit(graphId: string, message: string, nodesData: GraphNodeDto[], edgesData: GraphEdgeDto[], parametersData?: any[], abstractionsData?: any[]): Promise<GraphCommitEntity> {
    const commit = this.commitRepo.create({
      message,
      payload: { nodes: nodesData, edges: edgesData, parameters: parametersData, abstractions: abstractionsData },
      graph: { id: graphId },
    });
    return this.commitRepo.save(commit);
  }

  async getHistory(graphId: string): Promise<GraphCommitEntity[]> {
    return this.commitRepo.find({
      where: { graph: { id: graphId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findCommit(graphId: string, commitId: string): Promise<GraphCommitEntity | null> {
    return this.commitRepo.findOne({ where: { id: commitId, graph: { id: graphId } } });
  }
}
