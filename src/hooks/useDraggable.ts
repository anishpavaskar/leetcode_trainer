import { useState, useRef, useCallback } from 'react';

interface UseDraggableOptions {
  /** 'horizontal' = col-resize (left/right), 'vertical' = row-resize (top/bottom) */
  axis: 'horizontal' | 'vertical';
  /** Default percentage for the first panel */
  defaultPercent: number;
  /** Minimum percentage for the first panel */
  minPercent: number;
  /** Maximum percentage for the first panel (100 - min of second panel) */
  maxPercent: number;
}

export function useDraggable(
  containerRef: React.RefObject<HTMLElement | null>,
  options: UseDraggableOptions,
) {
  const { axis, defaultPercent, minPercent, maxPercent } = options;
  const [percent, setPercent] = useState(defaultPercent);
  const dragging = useRef(false);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;

    const onMove = (me: MouseEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      let pct: number;
      if (axis === 'horizontal') {
        pct = ((me.clientX - rect.left) / rect.width) * 100;
      } else {
        pct = ((me.clientY - rect.top) / rect.height) * 100;
      }
      setPercent(Math.min(maxPercent, Math.max(minPercent, pct)));
    };

    const onUp = () => {
      dragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [axis, minPercent, maxPercent, containerRef]);

  const cursor = axis === 'horizontal' ? 'cursor-col-resize' : 'cursor-row-resize';

  return { percent, handleDragStart, cursor };
}
