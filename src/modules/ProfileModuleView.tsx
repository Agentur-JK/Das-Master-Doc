import type { ReactNode } from 'react';
import type { ProfileModule } from '../content/schema';
import { Disclosure } from '../components/Disclosure';
import { Icon } from '../components/Icon';
import { Blocks, DerivedText, Line } from '../components/Text';

/** „ja<Tab>ich alleine“ → Wert + Bezeichnung; das Tabulatorzeichen bleibt im Text erhalten. */
function renderReach(text: string): ReactNode {
  const tab = text.indexOf('\t');
  if (tab < 0) return text;
  const value = text.slice(0, tab);
  const yes = value.trim().toLowerCase() === 'ja';
  return (
    <>
      <span className={`reach-value ${yes ? 'is-yes' : 'is-no'}`}>
        <Icon name={yes ? 'check' : 'cross'} />
        {value}
      </span>
      <span className="tab">{'\t'}</span>
      <span className="reach-label">{text.slice(tab + 1)}</span>
    </>
  );
}

/** Schlagworte als Tags; die Trennzeichen „, “ bleiben (für Screenreader hörbar) im Text. */
function renderKeywords(text: string): ReactNode {
  const parts = text.split(', ');
  return parts.map((word, i) => (
    <span key={i}>
      <span className="keyword">{word}</span>
      {i < parts.length - 1 && <span className="keyword-sep">, </span>}
    </span>
  ));
}

function Scale({ from, to, max }: { from: number; to: number; max: number }) {
  const w = 220;
  const pad = 10;
  const x = (v: number) => pad + (v / max) * (w - 2 * pad);
  return (
    <svg className="scale" viewBox={`0 0 ${w} 34`} aria-hidden="true" focusable="false">
      <rect x={pad} y="8" width={w - 2 * pad} height="8" rx="4" className="scale-track" />
      <rect x={x(from)} y="6" width={x(to) - x(from)} height="12" rx="6" className="scale-range" />
      {Array.from({ length: max + 1 }, (_, v) => (
        <g key={v}>
          <line x1={x(v)} x2={x(v)} y1="20" y2="23" className="scale-tick" />
          {(v === 0 || v === max || v === from || v === to) && (
            <text x={x(v)} y="32" textAnchor="middle" className="scale-label">
              {v}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function ProfileModuleView({ module: m }: { module: ProfileModule }) {
  return (
    <div className="profile">
      <Line n={m.titleLine} as="h3" className="profile-title" />
      <div className="profile-summary">
        <Line n={m.summary.headingLine} as="h4" className="profile-label" />
        {m.summary.lines.map((n) => (
          <Line key={n} n={n} className="profile-summary-text" />
        ))}
      </div>
      <dl className="profile-facts">
        <div className="fact fact-reach">
          <Line n={m.reach.headingLine} as="dt" />
          <dd>
            <ul className="reach-list">
              {m.reach.lines.map((n) => (
                <Line key={n} n={n} as="li" render={renderReach} />
              ))}
            </ul>
          </dd>
        </div>
        {m.scales.map((s) => (
          <div className="fact fact-scale" key={s.headingLine}>
            <Line n={s.headingLine} as="dt" />
            <dd>
              <Scale from={s.from} to={s.to} max={s.max} />
              <Line n={s.valueLine} as="span" className="scale-value" />
            </dd>
          </div>
        ))}
        <div className="fact fact-keywords">
          <Line n={m.keywords.headingLine} as="dt" />
          <dd>
            <Line n={m.keywords.line} as="p" className="keyword-line" render={renderKeywords} />
          </dd>
        </div>
      </dl>
      <Disclosure headingLevel={4} className="profile-more" label={<DerivedText d={m.more.label} />}>
        <DerivedText as="p" className="note" d={m.more.note} />
        <div className="profile-more-content">
          <Blocks blocks={m.more.blocks} headingLevel={5} />
        </div>
      </Disclosure>
    </div>
  );
}
