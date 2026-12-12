import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Heart } from 'lucide-react';
import GlassLink from './GlassLink';
import PortfolioButton from './PortfolioButton';
import { buttonOptics } from './buttonOptics';
import { GlassTabs } from './liquid-glass/glass-tabs';
import { sweepFrom, sweepPage } from './liquid-glass/glass-sweep';

const sections = [
  { value: 'home', label: 'Home' },
  { value: 'about', label: 'About' },
  { value: 'work', label: 'Work' },
  { value: 'projects', label: 'Projects' },
  { value: 'skills', label: 'Skills' },
  // { value: 'blogs', label: 'Blogs' },
];

const likedOptics = { ...buttonOptics, tintColor: '#fce2e9' };
const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

function HeaderActions({ live, onContact }) {
  const [liked, setLiked] = useState(false);
  const [sweeping, setSweeping] = useState(false);

  const like = (event) => {
    if (sweeping) return;
    const reverse = liked;
    const didPlay = sweepPage({
      ...sweepFrom(event.currentTarget, 'center'),
      under: null,
      reverse,
      speed: 1.8,
      tune: { gather: 250, snap: 380, release: 700, run: 1700, ramp: 120 },
      colors: ['#be3159', '#ef6587', '#ffb8cb', '#fff2f5'],
      work: Promise.resolve(),
      change: () => {
        if (!reverse) flushSync(() => setLiked(true));
      },
      onFinish: () => {
        if (reverse) setLiked(false);
        setSweeping(false);
      },
    });
    if (didPlay) setSweeping(true);
    else setLiked(!reverse);
  };

  return (
    <div className="v2-header-right" data-sweeping={sweeping ? '' : undefined}>
      <div className="v2-header-contact-slot" inert={sweeping}>
        <GlassLink href="#contact" primary icon={false} layer={{ live }} className="v2-header-contact" onClick={onContact}>Contact</GlassLink>
      </div>
      <PortfolioButton
        size="sm"
        tint={liked ? 0.7 : undefined}
        layer={{ live, optics: liked ? likedOptics : buttonOptics }}
        className="v2-like"
        aria-label="Like"
        aria-pressed={liked}
        icon={<Heart aria-hidden="true" fill={liked ? 'currentColor' : 'none'} />}
        iconPosition="start"
        onClick={like}
      >
        <span className="v2-like-text">{liked ? 'Liked' : 'Like'}</span>
      </PortfolioButton>
    </div>
  );
}

export default function Navigation({ onResume, modalOpen, caseSection }) {
  const [current, setCurrent] = useState('home');
  const [heroVisible, setHeroVisible] = useState(false);
  const scrollTarget = useRef(null);
  const live = heroVisible && !modalOpen;

  useEffect(() => {
    const hero = document.querySelector('.v2-intro');
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting));
    if (hero) observer.observe(hero);
    let frame = 0;
    const sync = (scrollEnded = false) => {
      const target = scrollTarget.current;
      if (target) {
        const root = document.documentElement;
        const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
        const maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
        const destination = Math.min(Math.max(0, target.getBoundingClientRect().top + window.scrollY - padding), maxScroll);
        if (Math.abs(window.scrollY - destination) < 2) {
          scrollTarget.current = null;
          return;
        }
        if (!scrollEnded) return;
        scrollTarget.current = null;
      }
      const readingLine = Math.min(150, window.innerHeight * 0.23);
      const contact = document.getElementById('contact');
      const contactTop = contact?.getBoundingClientRect().top;
      const atBottom = document.documentElement.scrollHeight - window.scrollY - window.innerHeight < 2;
      if (contactTop <= readingLine || (atBottom && contactTop < window.innerHeight)) {
        setCurrent(null);
        return;
      }
      const visible = sections.findLast(({ value }) => (
        document.getElementById(value)?.getBoundingClientRect().top <= readingLine
      ));
      setCurrent(visible?.value ?? 'home');
    };
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        sync();
      });
    };
    const onScrollEnd = () => sync(true);
    const onManualScroll = () => {
      if (!scrollTarget.current) return;
      scrollTarget.current = null;
      schedule();
    };
    const onScrollKey = (event) => {
      if (scrollKeys.has(event.key) && !event.defaultPrevented && !event.target.closest?.('a, button, input, textarea, select, [contenteditable]')) {
        onManualScroll();
      }
    };
    const initial = document.getElementById(window.location.hash.slice(1));
    initial?.scrollIntoView({ behavior: 'instant' });
    sync();
    const watchHero = new ResizeObserver(schedule);
    if (hero) watchHero.observe(hero);
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('scrollend', onScrollEnd);
    window.addEventListener('wheel', onManualScroll, { passive: true });
    window.addEventListener('touchmove', onManualScroll, { passive: true });
    window.addEventListener('keydown', onScrollKey);
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      watchHero.disconnect();
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('wheel', onManualScroll);
      window.removeEventListener('touchmove', onManualScroll);
      window.removeEventListener('keydown', onScrollKey);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const navigate = (value, updateUrl) => {
    const target = document.getElementById(value);
    scrollTarget.current = target;
    setCurrent(value);
    const hash = `#${value}`;
    if (updateUrl && window.location.hash !== hash) window.history.replaceState(window.history.state, '', hash);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
  };

  const selectContact = () => {
    scrollTarget.current = document.getElementById('contact');
    setCurrent(null);
  };

  return (
    <header className="v2-header v2-wrap" data-glass-skip="">
      <div className="v2-header-left">
        <PortfolioButton layer={{ live }} aria-haspopup="dialog" onClick={onResume}>Resume</PortfolioButton>
      </div>
      <nav className="v2-header-tabs" aria-label="Portfolio sections">
        <GlassTabs
          aria-label="Portfolio sections"
          className="v2-tabs"
          highlightClassName="v2-tabs-highlight"
          options={sections}
          value={caseSection ?? current}
          onOptionClick={(value) => navigate(value, true)}
          onOptionDrag={(value) => navigate(value, false)}
          size="lg"
        />
      </nav>
      <HeaderActions live={live} onContact={selectContact} />
    </header>
  );
}
