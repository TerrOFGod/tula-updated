import { Injectable, NotFoundException } from '@nestjs/common';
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
    });
  }

  async saveGraph(graph: Graph): Promise<Graph> {
    return this.graphRepo.save(graph);
  }

  async updateGraphElements(id: string, nodesData: GraphNodeDto[], edgesData: GraphEdgeDto[], parametersData?: any[], abstractionsData?: any[]) {
    // Fetch existing nodes and edges for this graph
    const existingNodes = await this.nodeRepo.find({ where: { graph: { id } } });
    const existingEdges = await this.edgeRepo.find({ where: { graph: { id } } });

    // Identify nodes to delete, update, and create
    const newNodeIds = new Set(nodesData.map(n => n.id));
    const nodesToDelete = existingNodes.filter(n => !newNodeIds.has(n.nodeId));
    const nodesToUpdate = existingNodes.filter(n => newNodeIds.has(n.nodeId));
    const existingNodeIds = new Set(existingNodes.map(n => n.nodeId));
    const nodesToCreate = nodesData.filter(n => !existingNodeIds.has(n.id));

    // Identify edges to delete, update, and create
    const newEdgeIds = new Set(edgesData.map(e => e.id));
    const edgesToDelete = existingEdges.filter(e => !newEdgeIds.has(e.edgeId));
    const edgesToUpdate = existingEdges.filter(e => newEdgeIds.has(e.edgeId));
    const existingEdgeIds = new Set(existingEdges.map(e => e.edgeId));
    const edgesToCreate = edgesData.filter(e => !existingEdgeIds.has(e.id));

    // Perform deletions
    if (nodesToDelete.length > 0) {
      await this.nodeRepo.remove(nodesToDelete);
    }
    if (edgesToDelete.length > 0) {
      await this.edgeRepo.remove(edgesToDelete);
    }

    // Perform updates
    for (const dbNode of nodesToUpdate) {
      const inputNode = nodesData.find(n => n.id === dbNode.nodeId);
      if (inputNode) {
        dbNode.type = inputNode.type;
        const nodeData = inputNode.data || {};
        if (inputNode.position) {
          nodeData.position = inputNode.position;
        }
        dbNode.data = nodeData;
      }
    }
    if (nodesToUpdate.length > 0) {
      await this.nodeRepo.save(nodesToUpdate);
    }

    for (const dbEdge of edgesToUpdate) {
      const inputEdge = edgesData.find(e => e.id === dbEdge.edgeId);
      if (inputEdge) {
        dbEdge.sourceNodeId = inputEdge.source;
        dbEdge.targetNodeId = inputEdge.target;
        dbEdge.data = inputEdge.data || {};
      }
    }
    if (edgesToUpdate.length > 0) {
      await this.edgeRepo.save(edgesToUpdate);
    }

    // Perform creations
    const newDbNodes = nodesToCreate.map(n => {
      const nodeData = n.data || {};
      if (n.position) {
        nodeData.position = n.position;
      }
      return this.nodeRepo.create({
        nodeId: n.id,
        type: n.type,
        data: nodeData,
        graph: { id },
      });
    });
    if (newDbNodes.length > 0) {
      await this.nodeRepo.save(newDbNodes);
    }

    const newDbEdges = edgesToCreate.map(e => {
      return this.edgeRepo.create({
        edgeId: e.id,
        sourceNodeId: e.source,
        targetNodeId: e.target,
        data: e.data || {},
        graph: { id },
      });
    });
    if (newDbEdges.length > 0) {
      await this.edgeRepo.save(newDbEdges);
    }

    if (parametersData !== undefined || abstractionsData !== undefined) {
      const updateData: any = { updatedAt: new Date() };
      if (parametersData !== undefined) updateData.parameters = parametersData;
      if (abstractionsData !== undefined) updateData.abstractions = abstractionsData;
      await this.graphRepo.update(id, updateData);
    } else {
      await this.graphRepo.update(id, { updatedAt: new Date() });
    }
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
