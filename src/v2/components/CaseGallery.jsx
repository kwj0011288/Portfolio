import { ArrowUpRight, Lock } from 'lucide-react';
import { useState } from 'react';
import { GlassLayer } from './liquid-glass/glass-layer';
import PortfolioButton from './PortfolioButton';
import { buttonOptics, buttonTint } from './buttonOptics';

const arrowOptics = { ...buttonOptics, refraction: 0.72, rim: 0.82, inner: 0.72 };

function moveLight(event) {
  if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = event.currentTarget;
  const { left, top, width, height } = card.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - left) / width));
  const y = Math.max(0, Math.min(1, (event.clientY - top) / height));
  card.style.setProperty('--light-x', `${x * 100}%`);
  card.style.setProperty('--light-y', `${y * 100}%`);
  card.style.setProperty('--art-x', `${(x - 0.5) * 2}%`);
  card.style.setProperty('--art-y', `${(y - 0.5) * 2}%`);
}

function ExperienceCover({ item }) {
  const { background, media = 'screen', subtitle } = item.experience;
  const art = item.coverScreens ?? [{ src: item.cover }];

  return (
    <>
      {background && <img className="v2-experience-backdrop" src={background} alt="" loading="lazy" />}
      <div className="v2-experience-copy">
        <p className="v2-experience-employment">{item.employment}</p>
        <h4>{item.name}</h4>
        <p>{subtitle ?? item.role}</p>
      </div>
      {media !== 'background' && (
        <div className="v2-experience-media" data-media={media} aria-hidden="true">
          {art.map(({ src }) => <img key={src} src={src} alt="" loading="lazy" />)}
        </div>
      )}
    </>
  );
}

export function CaseActions({ item, className = '', live = false, inDetail = false }) {
  if (!item.links?.length) return null;

  return (
    <div role="group" aria-label={`${item.name} links`} className={`v2-case-actions ${className}`} data-glass-skip="">
      {item.links.map(({ href, label }) => (
        <PortfolioButton key={href} asChild size="sm" tint={inDetail ? undefined : 0.8} layer={{ live }} icon={<ArrowUpRight aria-hidden="true" />}>
          <a href={href} target="_blank" rel="noreferrer">{label}</a>
        </PortfolioButton>
      ))}
    </div>
  );
}

export function CaseTile({ item, onSelect, compact = false }) {
  const [hovered, setHovered] = useState(false);
  const { detailsLocked, experience } = item;
  const Label = experience ? 'span' : 'h4';
  const hover = (event) => {
    if (event.pointerType === 'mouse' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setHovered(true);
  };

  return (
    <article data-glass-backdrop="" className={compact ? 'v2-tile v2-tile-compact' : 'v2-tile'}>
      <div className="v2-cover" data-cover={experience ? 'experience' : item.coverType} style={{ '--cover-color': item.color }} onPointerEnter={hover} onPointerMove={moveLight} onPointerLeave={() => setHovered(false)}>
        {experience ? <ExperienceCover item={item} /> : (
          <div className="v2-cover-visual" aria-hidden="true">
            {item.coverScreens ? item.coverScreens.map(({ src }) => (
              <img key={src} src={src} alt="" loading="lazy" />
            )) : <img src={item.cover} alt="" loading="lazy" />}
          </div>
        )}
        <Label className="v2-cover-label" title={`${item.name} · ${item.timeline}`}>
          <span className="v2-cover-name">{item.name}</span>
          <span className="v2-cover-dates">
            <span aria-hidden="true">·</span>
            <span className="v2-cover-period">{item.timeline}</span>
            {compact && <span className="v2-cover-year">{item.year}</span>}
          </span>
        </Label>
        <div className="v2-cover-light" aria-hidden="true" />
        <button
          type="button"
          className="v2-cover-trigger"
          data-glass-skip=""
          aria-label={detailsLocked ? `${item.name} details are locked` : `View ${item.name}`}
          aria-haspopup={detailsLocked ? undefined : 'dialog'}
          aria-disabled={detailsLocked}
          onClick={detailsLocked ? undefined : (event) => onSelect(item, event.currentTarget)}
        >
          <span className="v2-cover-arrow" data-glass-host="" aria-hidden="true">
            <GlassLayer live={hovered} pull={false} tint={compact ? buttonTint : 0.72} blur={compact ? 0 : 1} optics={compact ? buttonOptics : arrowOptics} />
            {detailsLocked ? <Lock /> : <ArrowUpRight />}
          </span>
        </button>
        {!compact && <CaseActions item={item} className="v2-cover-actions" live={hovered} />}
      </div>
      {!compact && <p className="v2-tile-copy" data-glass-skip="">{item.description}</p>}
    </article>
  );
}

export default function CaseGallery({ id, title, items, onSelect }) {
  const years = [...new Set(items.map(({ year }) => year))].sort((a, b) => b - a);

  return (
    <section className="v2-section v2-gallery" id={id} aria-labelledby={`v2-${id}-title`}>
      <div className="v2-wrap">
        <h2 className="v2-heading" id={`v2-${id}-title`}>{title}</h2>
        {years.map((year) => (
          <div className="v2-year-group" key={year}>
            <h3 className="v2-year">{year}</h3>
            <div className="v2-gallery-grid">
              {items.filter((item) => item.year === year).map((item) => (
                <CaseTile key={item.id} item={item} onSelect={onSelect} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
