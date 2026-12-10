import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { GraphsService } from '../application/graphs.service';
import { JwtAuthGuard } from '../../auth/api/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CreateGraphDto, UpdateGraphDto, UpdateGraphMetaDto, CreateCommitDto } from './dto/graphs.dto';

@ApiTags('Graphs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('graphs')
export class GraphsController {
  constructor(private readonly graphsService: GraphsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new graph' })
  create(@Request() req, @Body() body: CreateGraphDto) {
    return this.graphsService.create(req.user.id, body.title, body.description);
  }

  @Get()
  @ApiOperation({ summary: 'Get all graphs for current user' })
  findAll(@Request() req) {
    return this.graphsService.findAllForUser(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific graph with nodes and edges' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.graphsService.findOne(id, req.user.id);
  }

  @Patch(':id/meta')
  @ApiOperation({ summary: 'Update graph metadata (title, description, icon)' })
  updateMeta(@Request() req, @Param('id') id: string, @Body() body: UpdateGraphMetaDto) {
    return this.graphsService.updateMeta(id, req.user.id, body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update graph nodes and edges (Auto-save)' })
  update(@Request() req, @Param('id') id: string, @Body() body: UpdateGraphDto) {
    return this.graphsService.update(
      id,
      req.user.id,
      body.nodes,
      body.edges,
      body.parameters,
      body.abstractions,
      body.presentation,
      body.subgraphTemplates,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a graph' })
  remove(@Request() req, @Param('id') id: string) {
    return this.graphsService.remove(id, req.user.id);
  }

  @Post(':id/commits')
  @ApiOperation({ summary: 'Create a new graph commit' })
  commitVersion(
    @Request() req,
    @Param('id') id: string,
    @Body() body: CreateCommitDto,
  ) {
    return this.graphsService.commitVersion(
      id,
      req.user.id,
      body.message,
      body.nodes,
      body.edges,
      body.parameters,
      body.abstractions,
      body.presentation,
      body.subgraphTemplates,
    );
  }

  @Get(':id/commits')
  @ApiOperation({ summary: 'Get commit history for a graph' })
  getHistory(@Request() req, @Param('id') id: string) {
    return this.graphsService.getHistory(id, req.user.id);
  }

  @Post(':id/commits/:commitId/revert')
  @ApiOperation({ summary: 'Revert graph to a specific commit' })
  revertToCommit(
    @Request() req,
    @Param('id') id: string,
    @Param('commitId') commitId: string,
  ) {
    return this.graphsService.revertToCommit(id, commitId, req.user.id);
  }
}
