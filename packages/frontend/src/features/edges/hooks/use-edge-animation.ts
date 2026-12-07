import { useState, useEffect, useRef, useMemo } from "react";
import { edgeAnimationBus } from "../edge-animation-bus";

interface Particle {
  id: string;
  progress: number;
  startTime: number;
  duration: number;
  missed?: boolean;
}

const EMPTY_MAP: Record<string, Particle> = {};

export function useEdgeAnimation(edgeId: string, duration = 1000) {
  const [particleMap, setParticleMap] = useState<Record<string, Particle>>(EMPTY_MAP);
  const particleMapRef = useRef<Record<string, Particle>>(EMPTY_MAP);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      const now = performance.now();
      const current = particleMapRef.current;
      const updated: Record<string, Particle> = {};
      let activeCount = 0;
      let changed = false;

      for (const id in current) {
        const p = current[id];
        const elapsed = now - p.startTime;
        const progress = elapsed > 0 ? Math.min(elapsed / p.duration, 1) : 0;

        if (progress >= 1) {
          changed = true;
          continue;
        }
        if (progress !== p.progress) {
          changed = true;
        }
        updated[id] = { ...p, progress };
        activeCount++;
      }

      if (activeCount === 0) {
        particleMapRef.current = EMPTY_MAP;
        setParticleMap(EMPTY_MAP);
        rafRef.current = null;
        return;
      }

      particleMapRef.current = updated;
      if (changed) {
        setParticleMap(updated);
      }

      rafRef.current = requestAnimationFrame(update);
    };

    const unsubscribe = edgeAnimationBus.subscribeEdge(edgeId, (e) => {
      const newParticle: Particle = {
        id: e.unitId,
        progress: 0,
        startTime: performance.now(),
        duration: e.duration ?? duration,
        missed: e.missed,
      };
      const next = { ...particleMapRef.current, [e.unitId]: newParticle };
      particleMapRef.current = next;
      setParticleMap(next);

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(update);
      }
    });

    return () => {
      unsubscribe();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [edgeId, duration]);

  const particles = useMemo(
    () => Object.values(particleMap),
    [particleMap]
  );

  const isActive = particles.length > 0;
  const isMissedOnly = isActive && particles.every((p) => p.missed);
  return { particles, isActive, isMissedOnly };
}