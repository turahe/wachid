import { useEffect, useRef } from 'react';

export type LegoWorldStatus = 'on' | 'fallback' | 'reduced';

interface LegoWorldProps {
  onStatus: (status: LegoWorldStatus) => void;
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function LegoWorld({ onStatus }: LegoWorldProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onStatus('reduced');
      return;
    }
    if (!webglAvailable()) {
      onStatus('fallback');
      return;
    }

    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let disposeWorld: (() => void) | undefined;

    import('./createLegoWorld')
      .then(({ createLegoWorld }) => {
        if (disposed || !mountRef.current) return;
        try {
          disposeWorld = createLegoWorld(mountRef.current).dispose;
          onStatus('on');
        } catch {
          onStatus('fallback');
        }
      })
      .catch(() => {
        if (!disposed) onStatus('fallback');
      });

    return () => {
      disposed = true;
      disposeWorld?.();
    };
  }, [onStatus]);

  return (
    <div
      ref={mountRef}
      className="lego-world"
      aria-hidden="true"
    />
  );
}
