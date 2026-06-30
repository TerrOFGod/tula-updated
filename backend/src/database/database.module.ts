import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Graph } from './entities/graph.entity';
import { SimNodeEntity } from './entities/sim-node.entity';
import { SimEdgeEntity } from './entities/sim-edge.entity';
import { GraphCommitEntity } from './entities/graph-commit.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USER || 'tula_user',
      password: process.env.DB_PASSWORD || 'tula_password',
      database: process.env.DB_NAME || 'tula_db',
      entities: [User, Graph, SimNodeEntity, SimEdgeEntity, GraphCommitEntity],
      synchronize: process.env.NODE_ENV !== 'production', // Use carefully in prod
      autoLoadEntities: true,
    }),
    TypeOrmModule.forFeature([User, Graph, SimNodeEntity, SimEdgeEntity, GraphCommitEntity]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
