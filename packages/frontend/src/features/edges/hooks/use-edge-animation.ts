import { useState, useEffect, useRef, useMemo } from "react";
import { edgeAnimationBus } from "../edge-animation-bus";

interface Particle {
  id: string;
  progress: number;
  startTime: number;
  duration: number;
  missed?: boolean;
}

export function useEdgeAnimation(edgeId: string, duration = 1000) {
  // Храним частицы как объект (ключ = unitId), чтобы избежать потерь
  const [particleMap, setParticleMap] = useState<Record<string, Particle>>({});
  const particleMapRef = useRef<Record<string, Particle>>({});
  const rafRef = useRef<number | null>(null);

  // Подписка на шину – добавляем новую частицу
  useEffect(() => {
    return edgeAnimationBus.subscribe((e) => {
      if (e.edgeId !== edgeId) return;
      const newParticle: Particle = {
        id: e.unitId,
        progress: 0,
        startTime: performance.now(),
        duration: e.duration ?? duration,
        missed: e.missed,
      };
      particleMapRef.current = { ...particleMapRef.current, [e.unitId]: newParticle };
      setParticleMap({ ...particleMapRef.current });
    });
  }, [edgeId, duration]);

  // Непрерывный цикл обновления всех частиц
  useEffect(() => {
    const update = () => {
      const now = performance.now();
      const current = particleMapRef.current;
      const updated: Record<string, Particle> = {};

      for (const id in current) {
        const p = current[id];
        const elapsed = now - p.startTime;
        const progress = elapsed > 0 ? Math.min(elapsed / p.duration, 1) : 0;

        if (progress >= 1) {
          // Частица завершена – удаляем
          continue;
        }
        updated[id] = { ...p, progress };
      }

      // Если что-то изменилось (частицы добавились или удалились) – обновляем состояние
      if (Object.keys(updated).length !== Object.keys(current).length || 
          Object.values(updated).some((p, i) => p.progress !== Object.values(current)[i]?.progress)) {
        particleMapRef.current = updated;
        setParticleMap(updated);
      } else {
        // Даже если прогресс не изменился (редкий случай), обновляем ref, но не состояние
        particleMapRef.current = updated;
      }

      rafRef.current = requestAnimationFrame(update);
    };

    rafRef.current = requestAnimationFrame(update);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const particles = useMemo(
    () => Object.values(particleMap),
    [particleMap]
  );

  const isActive = particles.length > 0;
  const isMissedOnly = isActive && particles.every(p => p.missed);
  return { particles, isActive, isMissedOnly };
}