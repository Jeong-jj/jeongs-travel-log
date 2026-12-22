import { AlertTriangle, ExternalLink } from 'lucide-react';
import type { Certainty, ReferenceItem, ReferenceSection } from '../types/trip';
import { SectionHeading } from './SectionHeading';

const CERTAINTY_LABEL: Record<Certainty, string> = {
  confirmed: '확정',
  estimated: '예상',
  unverified: '확인 필요',
};

function ReferenceCard({ item }: { item: ReferenceItem }) {
  return (
    <article className="reference-item">
      <header>
        <h4>{item.title}</h4>
        {item.certainty && (
          <span className={`certainty certainty-${item.certainty}`}>
            {CERTAINTY_LABEL[item.certainty]}
          </span>
        )}
      </header>
      {item.summary && <p className="reference-summary">{item.summary}</p>}
      {item.steps && (
        <ol className="reference-steps">
          {item.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {item.facts && (
        <dl className="reference-facts">
          {item.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {item.phrases && (
        <ul className="reference-phrases">
          {item.phrases.map((phrase) => (
            <li key={phrase.text}>
              <strong lang={phrase.lang}>{phrase.text}</strong>
              {phrase.reading && <small>{phrase.reading}</small>}
              <span>{phrase.meaning}</span>
            </li>
          ))}
        </ul>
      )}
      {item.points && (
        <ul className="reference-points">
          {item.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
      {item.caution && (
        <p className="reference-caution">
          <AlertTriangle size={15} aria-hidden="true" />
          {item.caution}
        </p>
      )}
      {item.links && item.links.length > 0 && (
        <div className="card-links">
          {item.links.map((link) => (
            <a
              className="card-link"
              href={link.href}
              target="_blank"
              rel="noreferrer"
              key={link.id ?? link.href}
            >
              {link.label} <ExternalLink size={14} />
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

export function ReferenceView({ section }: { section: ReferenceSection }) {
  return (
    <>
      <SectionHeading
        eyebrow={section.eyebrow}
        title={section.title}
        note={section.description}
      />
      <div className="reference-groups">
        {section.groups.map((group) => (
          <section className="reference-group" key={group.id}>
            <h3>{group.label}</h3>
            {group.description && (
              <p className="reference-group-note">{group.description}</p>
            )}
            <div className="reference-items">
              {group.items.map((item) => (
                <ReferenceCard item={item} key={item.id} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
