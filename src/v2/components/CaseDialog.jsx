import { DialogTitle } from '@ui-sdk/react/dialog';
import { CaseActions, CaseTile } from './CaseGallery';
import CaseWindow from './CaseWindow';

export default function CaseDialog({ item, open, onClose, onSelect, related, trigger }) {
  return (
    <CaseWindow open={open} onClose={onClose} trigger={trigger} group={item.group} name={item.name}>
      {item.mark && <img className="v2-case-mark" src={item.mark} alt="" />}
      <DialogTitle className="v2-case-title">{item.name}</DialogTitle>
      <p className="v2-case-intro">{item.description}</p>
      <dl className="v2-case-meta">
        {item.timeline && <div><dt>Timeline</dt><dd>{item.timeline}</dd></div>}
        <div><dt>Role</dt><dd>{item.role}</dd></div>
        {item.employment && <div><dt>Employment</dt><dd>{item.employment}</dd></div>}
        {item.tools?.length > 0 && <div><dt>Tools</dt><dd>{item.tools.join(', ')}</dd></div>}
      </dl>
      {item.result && (
        <dl className="v2-case-results">
          {item.result.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {item.sections.map(({ title, body, bullets, images, tall, topics }) => (
        <section className="v2-case-block" key={title}>
          <h3>{title}</h3>
          {body && <p>{body}</p>}
          {bullets && <ul>{bullets.map((point, index) => <li key={index}>{point}</li>)}</ul>}
          {images && (
            <div className="v2-case-images" data-tall={Boolean(tall)}>
              {images.map(({ src, alt, caption, device, width, height }) => (
                <figure key={src} data-device={device}>
                  <img src={src} alt={alt} width={width} height={height} loading="lazy" />
                  {caption && <figcaption>{caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
          {topics && (
            <div className="v2-case-topics">
              {topics.map(({ title, body, bullets }) => (
                <div className="v2-case-topic" key={title}>
                  <h4>{title}</h4>
                  {body && <p>{body}</p>}
                  {bullets && <ul>{bullets.map((point) => <li key={point}>{point}</li>)}</ul>}
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
      <CaseActions item={item} className="v2-case-links" inDetail />
      <section className="v2-related">
        <h3>More {item.group.toLowerCase()}</h3>
        <div className="v2-gallery-grid">
          {related.map((other) => <CaseTile compact key={other.id} item={other} onSelect={onSelect} />)}
        </div>
      </section>
    </CaseWindow>
  );
}
