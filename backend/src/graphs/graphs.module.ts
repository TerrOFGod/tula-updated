import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphsController } from './graphs.controller';
import { GraphsService } from './graphs.service';
import { Graph } from '../database/entities/graph.entity';
import { SimNodeEntity } from '../database/entities/sim-node.entity';
import { SimEdgeEntity } from '../database/entities/sim-edge.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Graph, SimNodeEntity, SimEdgeEntity])],
  controllers: [GraphsController],
  providers: [GraphsService],
})
export class GraphsModule {}
