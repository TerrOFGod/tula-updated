import { useState, useEffect, useRef } from "react";
import { edgeAnimationBus } from "../edge-animation-bus";

/**
 * Lightweight edge activity hook for PositionableEdge stroke/marker highlighting.
 * Only triggers React state updates when animation activity starts or ends (~2 renders/sec),
 * while the 60fps particle animation loop runs isolated inside EdgeParticles.
 */
export function useEdgeAnimation(edgeId: string, duration = 1000) {
  const [activity, setActivity] = useState<{ isActive: boolean; isMissedOnly: boolean }>({
    isActive: false,
    isMissedOnly: false,
  });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeUntilRef = useRef<number>(0);

  useEffect(() => {
    const unsubscribe = edgeAnimationBus.subscribeEdge(edgeId, (e) => {
      const dur = e.duration ?? duration;
      const now = performance.now();
      activeUntilRef.current = Math.max(activeUntilRef.current, now + dur);

      setActivity((prev) => {
        const nextMissedOnly = prev.isActive ? prev.isMissedOnly && Boolean(e.missed) : Boolean(e.missed);
        if (prev.isActive && prev.isMissedOnly === nextMissedOnly) return prev;
        return { isActive: true, isMissedOnly: nextMissedOnly };
      });

      if (timerRef.current) clearTimeout(timerRef.current);
      const remaining = Math.max(16, activeUntilRef.current - now);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        activeUntilRef.current = 0;
        setActivity({ isActive: false, isMissedOnly: false });
      }, remaining);
    });

    return () => {
      unsubscribe();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [edgeId, duration]);

  return activity;
}
