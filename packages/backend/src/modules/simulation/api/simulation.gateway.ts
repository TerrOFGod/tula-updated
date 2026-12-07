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
    @MessageBody() data: { nodes: SimNode[]; edges: SimEdge[]; mode?: 'turn' | 'micro'; limit?: number; pendingTasks?: any[]; parameters?: any[] },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const result = this.simulationService.step(data.nodes, data.edges, data.mode, data.limit, data.pendingTasks, data.parameters);
      client.emit('stepResult', result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`WebSocket step failed: ${message}`, err instanceof Error ? err.stack : undefined);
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
