import { useRef, useState } from 'react';
import { motion as Motion, useInView } from 'motion/react';
import useMediaQuery from './useMediaQuery';
import graduation from '../assets/wonjae.webp';
import bridge from '../assets/wonjae-bridge.webp';
import skyline from '../assets/wonjae-skyline.webp';
import beach from '../assets/wonjae-beach.webp';

const photos = [
  { src: graduation, label: 'Graduation', alt: 'Wonjae Kim in graduation attire beside a bronze turtle statue' },
  { src: bridge, label: 'Under the bridge', alt: 'Wonjae Kim on a street beneath a bridge' },
  { src: skyline, label: 'City skyline', alt: 'Wonjae Kim looking out over the city from a rooftop' },
  { src: beach, label: 'At the beach', alt: 'Wonjae Kim standing by the water at the beach' },
];

const photoSpring = { type: 'spring', stiffness: 260, damping: 31 };
const markerSpring = { type: 'spring', stiffness: 340, damping: 30 };
const instant = { duration: 0 };

export default function AboutPhotos() {
  const [index, setIndex] = useState(0);
  const gallery = useRef(null);
  const press = useRef(null);
  const visible = useInView(gallery, { amount: 0.35 });
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const adjacent = (step) => Math.min(Math.max(index + step, 0), photos.length - 1);
  const advance = () => setIndex((current) => (current + 1) % photos.length);

  const onKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next = adjacent(event.key === 'ArrowRight' ? 1 : -1);
    setIndex(next);
    event.currentTarget.querySelectorAll('button')[next]?.focus();
  };

  const onPointerDown = (event) => {
    if (event.pointerType === 'touch' && event.isPrimary) {
      press.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    }
  };

  const onPointerUp = (event) => {
    const start = press.current;
    if (start?.id !== event.pointerId) return;
    press.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) setIndex(adjacent(dx < 0 ? 1 : -1));
  };

  return (
    <section ref={gallery} className="v2-portrait-gallery" data-playing={visible && !reducedMotion ? '' : undefined} aria-label="About me photos" aria-roledescription="carousel">
      <button
        type="button"
        className="v2-portrait-view"
        aria-label={`Show next photo. Current photo: ${photos[index].alt}`}
        onClick={advance}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { press.current = null; }}
      >
        <Motion.span
          className="v2-portrait-track"
          initial={false}
          animate={{ x: `${-index * 100}%` }}
          transition={reducedMotion ? instant : photoSpring}
        >
          {photos.map(({ src, alt }, position) => (
            <img key={src} className="v2-portrait" src={src} width="1200" height="1200" alt={alt} aria-hidden={position !== index} loading="lazy" decoding="async" draggable={false} />
          ))}
        </Motion.span>
      </button>
      <div className="v2-portrait-pagination" role="group" aria-label="Choose a photo" onKeyDown={onKeyDown}>
        {photos.map(({ label }, position) => {
          const active = index === position;
          const transition = reducedMotion ? instant : markerSpring;
          return (
            <Motion.button key={label} type="button" aria-label={`Show ${label.toLowerCase()} photo`} aria-pressed={active} onClick={() => setIndex(position)} initial={false} animate={{ width: active ? 54 : 24 }} transition={transition}>
              <Motion.span className="v2-portrait-marker" aria-hidden="true" initial={false} animate={{ width: active ? 44 : 8 }} transition={transition}>
                {active && !reducedMotion && <span className="v2-portrait-progress" onAnimationEnd={() => setIndex((current) => current === position ? (current + 1) % photos.length : current)} />}
              </Motion.span>
            </Motion.button>
          );
        })}
      </div>
    </section>
  );
}
