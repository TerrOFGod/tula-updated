import React, { memo, useEffect, useRef, useState } from 'react';
import { EdgeLabelRenderer } from '@xyflow/react';
import { edgeAnimationBus } from '../edge-animation-bus';

interface Particle {
  id: string;
  progress: number;
  startTime: number;
  duration: number;
  missed?: boolean;
}

interface EdgeParticlesProps {
  edgeId: string;
  color: string;
  defaultDuration?: number;
  getPointAtProgress: (progress: number) => { x: number; y: number };
}

export const EdgeParticles: React.FC<EdgeParticlesProps> = memo(({
  edgeId,
  color,
  defaultDuration = 1000,
  getPointAtProgress,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const particlesRef = useRef<Record<string, Particle>>({});
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      const now = performance.now();
      const current = particlesRef.current;
      const nextMap: Record<string, Particle> = {};
      const nextList: Particle[] = [];

      for (const id in current) {
        const p = current[id];
        const elapsed = now - p.startTime;
        const progress = elapsed > 0 ? Math.min(elapsed / p.duration, 1) : 0;
        if (progress >= 1) continue;
        const updated = { ...p, progress };
        nextMap[id] = updated;
        nextList.push(updated);
      }

      particlesRef.current = nextMap;
      setParticles(nextList);

      if (nextList.length === 0) {
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(update);
    };

    const unsubscribe = edgeAnimationBus.subscribeEdge(edgeId, (e) => {
      const p: Particle = {
        id: e.unitId,
        progress: 0,
        startTime: performance.now(),
        duration: e.duration ?? defaultDuration,
        missed: e.missed,
      };
      const nextMap = { ...particlesRef.current, [e.unitId]: p };
      particlesRef.current = nextMap;
      setParticles(Object.values(nextMap));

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
  }, [edgeId, defaultDuration]);

  if (particles.length === 0) return null;

  return (
    <EdgeLabelRenderer>
      {particles.map((particle) => {
        if (particle.missed) {
          const mid = getPointAtProgress(0.5);
          const opacity = Math.max(0, 1 - particle.progress);
          return (
            <div
              key={particle.id}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transform: `translate3d(${mid.x}px, ${mid.y - 14 - particle.progress * 10}px, 0) translate(-50%, -50%)`,
                opacity,
                pointerEvents: 'none',
                zIndex: 1020,
              }}
              className="px-1.5 py-0.5 rounded-full bg-rose-50 border border-rose-300 text-rose-700 text-[10px] font-bold shadow-sm whitespace-nowrap"
            >
              ✕ miss
            </div>
          );
        }

        const point = getPointAtProgress(particle.progress);
        return (
          <div
            key={particle.id}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 11,
              height: 11,
              background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${color} 70%, ${color}e0 100%)`,
              borderRadius: '50%',
              transform: `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`,
              pointerEvents: 'none',
              boxShadow: `0 0 8px ${color}, 0 0 14px ${color}80`,
              zIndex: 1015,
              willChange: 'transform',
            }}
          />
        );
      })}
    </EdgeLabelRenderer>
  );
});

EdgeParticles.displayName = 'EdgeParticles';
