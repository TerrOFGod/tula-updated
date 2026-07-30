import { Injectable, NotFoundException } from '@nestjs/common';
import { Graph } from '../../../database/entities/graph.entity';
import { GraphCommitEntity } from '../../../database/entities/graph-commit.entity';
import { GraphNodeDto, GraphEdgeDto } from '../api/dto/graphs.dto';
import { GraphRepository } from '../infrastructure/graph.repository';

@Injectable()
export class GraphsService {
  constructor(private readonly graphRepository: GraphRepository) {}

  async create(userId: string, title?: string, description?: string): Promise<Graph> {
    return this.graphRepository.create(userId, title, description);
  }

  async findAllForUser(userId: string): Promise<Graph[]> {
    return this.graphRepository.findAllForUser(userId);
  }

  async findOne(id: string, userId: string): Promise<Graph> {
    const graph = await this.graphRepository.findOne(id, userId);
    if (!graph) throw new NotFoundException('Graph not found');
    return graph;
  }

  async updateMeta(id: string, userId: string, dto: { title?: string; description?: string; icon?: string }): Promise<Graph> {
    const graph = await this.findOne(id, userId);
    if (dto.title !== undefined) graph.title = dto.title;
    if (dto.description !== undefined) graph.description = dto.description;
    if (dto.icon !== undefined) graph.icon = dto.icon;
    
    return this.graphRepository.saveGraph(graph);
  }

  async update(id: string, userId: string, nodesData: GraphNodeDto[], edgesData: GraphEdgeDto[], parametersData?: any[], abstractionsData?: any[]): Promise<Graph> {
    await this.findOne(id, userId); // verify ownership

    await this.graphRepository.updateGraphElements(id, nodesData, edgesData, parametersData, abstractionsData);
    
    return this.findOne(id, userId);
  }

  async remove(id: string, userId: string): Promise<void> {
    const graph = await this.findOne(id, userId);
    await this.graphRepository.removeGraph(graph);
  }

  async commitVersion(graphId: string, userId: string, message: string, nodesData: GraphNodeDto[], edgesData: GraphEdgeDto[], parametersData?: any[], abstractionsData?: any[]): Promise<GraphCommitEntity> {
    const graph = await this.findOne(graphId, userId); // verify ownership
    
    // Auto-save graph before committing
    await this.update(graphId, userId, nodesData, edgesData, parametersData, abstractionsData);

    return this.graphRepository.createCommit(graphId, message, nodesData, edgesData, parametersData, abstractionsData);
  }

  async getHistory(graphId: string, userId: string): Promise<GraphCommitEntity[]> {
    await this.findOne(graphId, userId); // verify ownership
    return this.graphRepository.getHistory(graphId);
  }

  async revertToCommit(graphId: string, commitId: string, userId: string): Promise<Graph> {
    const graph = await this.findOne(graphId, userId);
    const commit = await this.graphRepository.findCommit(graphId, commitId);
    if (!commit) throw new NotFoundException('Commit not found');

    const { nodes, edges, parameters, abstractions } = commit.payload;
    return this.update(graphId, userId, nodes || [], edges || [], parameters, abstractions);
  }
}

