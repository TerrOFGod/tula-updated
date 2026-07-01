import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphsController } from './api/graphs.controller';
import { GraphsService } from './application/graphs.service';
import { Graph } from '../../database/entities/graph.entity';
import { SimNodeEntity } from '../../database/entities/sim-node.entity';
import { SimEdgeEntity } from '../../database/entities/sim-edge.entity';
import { GraphCommitEntity } from '../../database/entities/graph-commit.entity';

import { GraphRepository } from './infrastructure/graph.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Graph, SimNodeEntity, SimEdgeEntity, GraphCommitEntity])],
  controllers: [GraphsController],
  providers: [GraphRepository, GraphsService],
  exports: [GraphsService],
})
export class GraphsModule {}
