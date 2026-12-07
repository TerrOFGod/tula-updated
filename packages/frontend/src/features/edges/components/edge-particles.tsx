import React from 'react';
import { EdgeLabelRenderer } from '@xyflow/react';

interface EdgeParticlesProps {
  particles: Array<{ id: string; progress: number; missed?: boolean }>;
  color: string;
  getPointAtProgress: (progress: number) => { x: number; y: number };
}

export const EdgeParticles: React.FC<EdgeParticlesProps> = ({
  particles,
  color,
  getPointAtProgress,
}) => {
  return (
    <EdgeLabelRenderer>
      {particles.map((particle) => {
        const point = getPointAtProgress(particle.progress);
        const isMissed = particle.missed;
        if (isMissed) return null;

        return (
          <div
            key={particle.id}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 12,
              height: 12,
              background: `radial-gradient(circle at 35% 35%, #ffffff 0%, ${color} 70%, ${color}e0 100%)`,
              borderRadius: '50%',
              transform: `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`,
              pointerEvents: 'none',
              boxShadow: `0 0 8px ${color}, 0 0 16px ${color}80`,
              zIndex: 10,
              willChange: 'transform',
            }}
          />
        );
      })}
    </EdgeLabelRenderer>
  );
};