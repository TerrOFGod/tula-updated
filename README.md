# Tula Simulation Platform

Tula is a high-performance visual graph simulation and optimization engine designed for modeling resources, pools, delays, and converters in real-time. Built as a monorepo, it features a NestJS backend for heavy simulation calculations and parameter balancing, and a Next.js (React Flow) frontend for a highly interactive, animated user experience.

---

## 🏗️ Architecture

The monorepo contains three primary packages managed via `pnpm` workspaces:
1. **`backend` (NestJS)**:
   - Exposes REST endpoints and Socket.IO namespaces (`/simulation`).
   - Runs graph simulation logic, Louvain community detection, Tarjan deadlock cycle checks, and Promela/SMV/PRISM specification verifications.
   - Hosts an Evolutionary Balancer using a genetic algorithm to optimize edge weights against target state distributions.
2. **`frontend` (Next.js)**:
   - Renders the interactive canvas via React Flow.
   - Animates flow transfers dynamically using requestAnimationFrame frame batching.
   - Integrates with Socket.IO for continuous runs, and supports Russian/English locale switching.
3. **`shared`**:
   - Houses common TypeScript interfaces, graph models (`Graph`, `SimNode`, `SimEdge`), and simulation helpers to guarantee compilation-level type consistency.

---

## ⚡ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v20+
- [pnpm](https://pnpm.io/) v9+
- [Docker & Docker Compose](https://www.docker.com/) (optional, for containerized run)

### Running Locally
1. **Install Dependencies**:
   ```bash
   pnpm install
   ```
2. **Run Dev Servers**:
   ```bash
   pnpm dev
   ```
   - Frontend runs on: `http://localhost:3000`
   - Backend runs on: `http://localhost:5000`

### Running in Docker
Start the entire stack (NestJS, Next.js, and Prometheus scraping):
```bash
docker-compose up --build
```

---

## 📊 Data Schema

Tula represents simulations using a directed graph. Mocks and fixtures conform to the following shared schemas:

### Node Schema (`SimNode`)
```typescript
interface SimNode {
  id: string;
  type: 'source' | 'pool' | 'consumer' | 'converter' | 'gate' | 'random' | 'delay' | 'trigger' | 'end';
  data: {
    name?: string;
    label?: string;
    // Pool specific attributes
    value?: number;
    initialValue?: number;
    capacity?: number;
    // Source specific attributes
    generationRate?: number;
  };
}
```

### Edge Schema (`SimEdge`)
```typescript
interface SimEdge {
  id: string;
  source: string;
  target: string;
  data: {
    value: number; // The throughput/rate limit of this edge
  };
}
```

---

## 🔌 API & WebSocket Documentation

### REST Endpoints
- **Authentication**: `POST /auth/login` (generates JWT guest token)
- **Simulation Step**: `POST /simulation/step`
- **ARIMA Forecast**: `POST /simulation/forecast`
- **Health Checks**: `GET /health`
- **Prometheus Metrics**: `GET /metrics`

### Socket.IO Gateway (`/simulation`)
Establish a WebSocket connection to stream continuous simulation frames:
- **Event: `step`**: Send `{ nodes, edges }` to evaluate one step. Returns `stepResult`.
- **Event: `startStream`**: Send `{ nodes, edges, intervalMs }` to trigger server-side streaming. Emits `streamResult` every interval.
- **Event: `stopStream`**: Stop the active stream loop.

---

## 🛠️ Guide: Creating Custom Abstractions & Templates

Tula is designed to be easily extensible. You can define custom node templates in the codebase:

### 1. Register a Node Template
In `shared/config/node-config.ts` (or similar), declare your template metadata, default styling, and default properties:
```typescript
export const nodeConfig = {
  customPool: {
    struct: {
      type: 'pool',
      data: { capacity: 200, initialValue: 50 },
    },
    icon: 'Database',
    style: 'border-blue-500 bg-blue-50/50',
  }
};
```

### 2. Register Custom Behaviors
To change how a node handles inputs/outputs during step evaluation, add or modify a strategy in the backend under `backend/src/core/simulation/tree/strategies/`. Inherit from the base behaviour pattern, implement the logic, and register it in the `TreeBasedEngine`.
