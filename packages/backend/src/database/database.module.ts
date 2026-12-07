import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './entities/user.entity';
import { Graph } from './entities/graph.entity';
import { SimNodeEntity } from './entities/sim-node.entity';
import { SimEdgeEntity } from './entities/sim-edge.entity';
import { GraphCommitEntity } from './entities/graph-commit.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: parseInt(config.get<string>('DB_PORT', '5432'), 10),
        username: config.get<string>('DB_USER', 'tula_user'),
        password: config.get<string>('DB_PASSWORD', 'tula_password'),
        database: config.get<string>('DB_NAME', 'tula_db'),
        entities: [User, Graph, SimNodeEntity, SimEdgeEntity, GraphCommitEntity],
        synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true' || config.get<string>('NODE_ENV') !== 'production',
        autoLoadEntities: true,
        extra: {
          max: Number(config.get<string>('DB_POOL_MAX') || 20),
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 5000,
        },
      }),
    }),
    TypeOrmModule.forFeature([User, Graph, SimNodeEntity, SimEdgeEntity, GraphCommitEntity]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
