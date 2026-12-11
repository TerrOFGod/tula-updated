export type EdgeAnimationEvent = {
  edgeId: string;
  unitId: string;
  missed?: boolean;
  duration?: number;
  amount?: number;
  isTrigger?: boolean;
};

type Listener = (e: EdgeAnimationEvent) => void;

class EdgeAnimationBus {
  private listeners = new Set<Listener>();
  private edgeListeners = new Map<string, Set<Listener>>();

  emit(e: EdgeAnimationEvent) {
    this.listeners.forEach((l) => l(e));
    const scoped = this.edgeListeners.get(e.edgeId);
    if (scoped) {
      scoped.forEach((l) => l(e));
    }
  }

  subscribe(cb: Listener) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  subscribeEdge(edgeId: string, cb: Listener) {
    let scoped = this.edgeListeners.get(edgeId);
    if (!scoped) {
      scoped = new Set();
      this.edgeListeners.set(edgeId, scoped);
    }
    scoped.add(cb);
    return () => {
      const set = this.edgeListeners.get(edgeId);
      if (set) {
        set.delete(cb);
        if (set.size === 0) {
          this.edgeListeners.delete(edgeId);
        }
      }
    };
  }
}

export const edgeAnimationBus = new EdgeAnimationBus();

export type GroupAnimationEvent = {
  groupId: string;
  duration?: number;
  kind?: "active" | "warning";
};

type GroupListener = (e: GroupAnimationEvent) => void;

class GroupAnimationBus {
  private groupListeners = new Map<string, Set<GroupListener>>();

  emit(e: GroupAnimationEvent) {
    const scoped = this.groupListeners.get(e.groupId);
    if (scoped) {
      scoped.forEach((l) => l(e));
    }
  }

  subscribeGroup(groupId: string, cb: GroupListener) {
    let scoped = this.groupListeners.get(groupId);
    if (!scoped) {
      scoped = new Set();
      this.groupListeners.set(groupId, scoped);
    }
    scoped.add(cb);
    return () => {
      const set = this.groupListeners.get(groupId);
      if (set) {
        set.delete(cb);
        if (set.size === 0) {
          this.groupListeners.delete(groupId);
        }
      }
    };
  }
}

export const groupAnimationBus = new GroupAnimationBus();
