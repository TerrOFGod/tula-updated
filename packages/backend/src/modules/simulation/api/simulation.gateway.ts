import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { SimulationService } from '../application/simulation.service';
import { SimNode, SimEdge } from '@tula/simulation-engine';
import { RngConfig, TickBoundaryConfig } from '@tula/shared-types';
import { Logger, OnModuleDestroy } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'simulation',
})
export class SimulationGateway implements OnGatewayConnection, OnGatewayDisconnect, OnModuleDestroy {
  private readonly logger = new Logger(SimulationGateway.name);
  private activeStreams = new Map<string, NodeJS.Timeout>();

  @WebSocketServer()
  server: Server;

  constructor(private readonly simulationService: SimulationService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.stopStream(client.id);
  }

  @SubscribeMessage('step')
  handleStep(
    @MessageBody() data: {
      nodes: SimNode[];
      edges: SimEdge[];
      mode?: 'turn' | 'micro';
      limit?: number;
      pendingTasks?: any[];
      parameters?: any[];
      rng?: RngConfig;
    },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const result = this.simulationService.step(
        data.nodes,
        data.edges,
        data.mode,
        data.limit,
        data.pendingTasks,
        data.parameters,
        data.rng,
      );
      client.emit('stepResult', result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`WebSocket step failed: ${message}`, err instanceof Error ? err.stack : undefined);
      client.emit('simulationError', { message });
    }
  }

  @SubscribeMessage('stepTick')
  handleStepTick(
    @MessageBody() data: {
      nodes: SimNode[];
      edges: SimEdge[];
      pendingTasks?: any[];
      parameters?: any[];
      rng?: RngConfig;
      boundary?: TickBoundaryConfig;
    },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const result = this.simulationService.stepUntilBoundary({
        nodes: data.nodes,
        edges: data.edges,
        pendingTasks: data.pendingTasks,
        parameters: data.parameters,
        rng: data.rng,
        boundary: data.boundary,
      });
      client.emit('stepTickResult', result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`WebSocket stepTick failed: ${message}`, err instanceof Error ? err.stack : undefined);
      client.emit('simulationError', { message });
    }
  }

  @SubscribeMessage('stepComponent')
  handleStepComponent(
    @MessageBody() data: {
      nodes: SimNode[];
      edges: SimEdge[];
      componentNodeIds: string[];
      pendingTasks?: any[];
      parameters?: any[];
      rng?: RngConfig;
      maxMicroStepsPerTick?: number;
    },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const result = this.simulationService.stepUntilBoundary({
        nodes: data.nodes,
        edges: data.edges,
        pendingTasks: data.pendingTasks,
        parameters: data.parameters,
        rng: data.rng,
        componentNodeIds: data.componentNodeIds,
        boundary: {
          mode: 'component_exit',
          maxMicroStepsPerTick: data.maxMicroStepsPerTick ?? 500,
        },
      });
      client.emit('stepTickResult', result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`WebSocket stepComponent failed: ${message}`, err instanceof Error ? err.stack : undefined);
      client.emit('simulationError', { message });
    }
  }

  @SubscribeMessage('runSession')
  handleRunSession(
    @MessageBody() data: {
      nodes: SimNode[];
      edges: SimEdge[];
      ticks?: number;
      pendingTasks?: any[];
      parameters?: any[];
      rng?: RngConfig;
      boundary?: TickBoundaryConfig;
      targetTickValue?: number;
      recordFlowStats?: boolean;
    },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const result = this.simulationService.runTicks({
        nodes: data.nodes,
        edges: data.edges,
        ticks: data.ticks,
        pendingTasks: data.pendingTasks,
        parameters: data.parameters,
        rng: data.rng,
        boundary: data.boundary,
        targetTickValue: data.targetTickValue,
        recordFlowStats: data.recordFlowStats ?? true,
      });
      client.emit('sessionResult', result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`WebSocket runSession failed: ${message}`, err instanceof Error ? err.stack : undefined);
      client.emit('simulationError', { message });
    }
  }

  @SubscribeMessage('startStream')
  handleStartStream(
    @MessageBody() data: { nodes: SimNode[]; edges: SimEdge[]; intervalMs?: number },
    @ConnectedSocket() client: Socket,
  ) {
    const { nodes, edges, intervalMs = 1000 } = data;
    this.stopStream(client.id);

    this.logger.log(`Starting simulation stream for client ${client.id}`);
    let currentNodes = [...nodes];
    let currentEdges = [...edges];

    const intervalId = setInterval(() => {
      try {
        const result = this.simulationService.step(currentNodes, currentEdges);
        client.emit('streamResult', result);

        // Update local state for next step
        if (result.statePatches && result.statePatches.length > 0) {
          const patchMap = new Map<string, Record<string, any>>();
          for (let i = 0; i < result.statePatches.length; i++) {
            const p = result.statePatches[i];
            patchMap.set(p.nodeId, p.data);
          }
          currentNodes = currentNodes.map((node) => {
            const patchData = patchMap.get(node.id);
            if (patchData) {
              return {
                ...node,
                data: {
                  ...node.data,
                  ...patchData,
                },
              };
            }
            return node;
          });
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        this.logger.error(`WebSocket stream step failed for client ${client.id}: ${message}`);
        client.emit('simulationError', { message });
        this.stopStream(client.id);
      }
    }, intervalMs);

    this.activeStreams.set(client.id, intervalId);
  }

  @SubscribeMessage('stopStream')
  handleStopStream(@ConnectedSocket() client: Socket) {
    this.logger.log(`Stopping simulation stream for client ${client.id}`);
    this.stopStream(client.id);
  }

  onModuleDestroy() {
    for (const intervalId of this.activeStreams.values()) {
      clearInterval(intervalId);
    }
    this.activeStreams.clear();
  }

  private stopStream(clientId: string) {
    const intervalId = this.activeStreams.get(clientId);
    if (intervalId) {
      clearInterval(intervalId);
      this.activeStreams.delete(clientId);
    }
  }
}
