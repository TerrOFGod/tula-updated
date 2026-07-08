type EdgeAnimationEvent = {
  edgeId: string
  unitId: string
  missed?: boolean
  duration?: number
}

type Listener = (e: EdgeAnimationEvent) => void

class EdgeAnimationBus {
  private listeners = new Set<Listener>()

  emit(e: EdgeAnimationEvent) {
    console.log('Bus emit', e);
    this.listeners.forEach(l => l(e))
  }

  subscribe(cb: Listener) {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }
}

export const edgeAnimationBus = new EdgeAnimationBus()