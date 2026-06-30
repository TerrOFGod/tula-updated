import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Graph } from '../database/entities/graph.entity';
import { SimNodeEntity } from '../database/entities/sim-node.entity';
import { SimEdgeEntity } from '../database/entities/sim-edge.entity';
import { GraphCommitEntity } from '../database/entities/graph-commit.entity';

@Injectable()
export class GraphsService {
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

  async findOne(id: string, userId: string): Promise<Graph> {
    const graph = await this.graphRepo.findOne({
      where: { id, user: { id: userId } },
      relations: { nodes: true, edges: true },
    });
    if (!graph) throw new NotFoundException('Graph not found');
    return graph;
  }

  async updateMeta(id: string, userId: string, dto: { title?: string; description?: string; icon?: string }): Promise<Graph> {
    const graph = await this.findOne(id, userId);
    if (dto.title !== undefined) graph.title = dto.title;
    if (dto.description !== undefined) graph.description = dto.description;
    if (dto.icon !== undefined) graph.icon = dto.icon;
    
    return this.graphRepo.save(graph);
  }

  async update(id: string, userId: string, nodesData: any[], edgesData: any[]): Promise<Graph> {
    const graph = await this.findOne(id, userId);
    
    // Explicitly delete all nodes and edges for this graph using query builder
    await this.nodeRepo.createQueryBuilder()
      .delete()
      .where("graphId = :id", { id })
      .execute();
      
    await this.edgeRepo.createQueryBuilder()
      .delete()
      .where("graphId = :id", { id })
      .execute();

    const newNodes = nodesData.map(n => {
      // Inject position into data so it's persisted in JSON column
      const nodeData = n.data || {};
      nodeData.position = n.position;
      
      return this.nodeRepo.create({
        nodeId: n.id || n.nodeId,
        type: n.type,
        data: nodeData,
        graph: { id },
      });
    });

    const newEdges = edgesData.map(e => this.edgeRepo.create({
      edgeId: e.id || e.edgeId,
      sourceNodeId: e.source || e.sourceNodeId,
      targetNodeId: e.target || e.targetNodeId,
      data: e.data || {},
      graph: { id },
    }));

    await this.nodeRepo.save(newNodes);
    await this.edgeRepo.save(newEdges);
    await this.graphRepo.update(id, { updatedAt: new Date() });
    
    return this.findOne(id, userId);
  }

  async remove(id: string, userId: string): Promise<void> {
    const graph = await this.findOne(id, userId);
    await this.graphRepo.remove(graph);
  }

  async commitVersion(graphId: string, userId: string, message: string, nodesData: any[], edgesData: any[]): Promise<GraphCommitEntity> {
    const graph = await this.findOne(graphId, userId); // verify ownership
    
    // Auto-save graph before committing
    await this.update(graphId, userId, nodesData, edgesData);

    const commit = this.commitRepo.create({
      message,
      payload: { nodes: nodesData, edges: edgesData },
      graph: { id: graphId },
    });
    
    return this.commitRepo.save(commit);
  }

  async getHistory(graphId: string, userId: string): Promise<GraphCommitEntity[]> {
    await this.findOne(graphId, userId); // verify ownership
    return this.commitRepo.find({
      where: { graph: { id: graphId } },
      order: { createdAt: 'DESC' },
    });
  }

  async revertToCommit(graphId: string, commitId: string, userId: string): Promise<Graph> {
    const graph = await this.findOne(graphId, userId);
    const commit = await this.commitRepo.findOne({ where: { id: commitId, graph: { id: graphId } } });
    if (!commit) throw new NotFoundException('Commit not found');

    const { nodes, edges } = commit.payload;
    return this.update(graphId, userId, nodes || [], edges || []);
  }
}

