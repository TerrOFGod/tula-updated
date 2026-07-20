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
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'simulation',
})
export class SimulationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(SimulationGateway.name);
  private activeStreams = new Map<string, { intervalId: NodeJS.Timeout; nodes: SimNode[]; edges: SimEdge[] }>();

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
          currentNodes = currentNodes.map((node) => {
            const patch = result.statePatches.find((p) => p.nodeId === node.id);
            if (patch) {
              return {
                ...node,
                data: {
                  ...node.data,
                  ...patch.data,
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

    this.activeStreams.set(client.id, { intervalId, nodes, edges });
  }

  @SubscribeMessage('stopStream')
  handleStopStream(@ConnectedSocket() client: Socket) {
    this.logger.log(`Stopping simulation stream for client ${client.id}`);
    this.stopStream(client.id);
  }

  private stopStream(clientId: string) {
    const stream = this.activeStreams.get(clientId);
    if (stream) {
      clearInterval(stream.intervalId);
      this.activeStreams.delete(clientId);
    }
  }
}
