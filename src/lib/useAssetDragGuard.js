import { useRef } from 'react';

export function useAssetDragGuard() {
  const press = useRef(null);

  const trackDrag = (event) => {
    const start = press.current;
    if (start?.id !== event.pointerId || start.dragged) return;
    start.dragged = Math.hypot(event.clientX - start.x, event.clientY - start.y) >= start.threshold;
  };

  return {
    onPointerDownCapture(event) {
      if (!event.isPrimary || event.button !== 0) return;
      press.current = event.target.closest?.('a[href], button, [data-drag-guard]') ? {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        threshold: event.pointerType === 'touch' ? 10 : 5,
        dragged: false,
      } : null;
    },
    onPointerMoveCapture: trackDrag,
    onPointerUpCapture(event) {
      trackDrag(event);
      if (press.current?.id === event.pointerId) press.current.id = null;
    },
    onPointerCancelCapture(event) {
      if (press.current?.id === event.pointerId) press.current = null;
    },
    onClickCapture(event) {
      if (event.detail > 0 && press.current?.dragged) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    onDragStartCapture(event) {
      if (event.target.closest?.('img, a[href], svg image')) event.preventDefault();
    },
  };
}
