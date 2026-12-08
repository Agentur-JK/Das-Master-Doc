import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { unit, ui, type ParsedModule } from '../content';
import { jumpTo } from './Frame';
import { Icon } from './Icon';
import { DerivedText } from './Text';

export function PageHeader() {
  const h = unit.header;
  return (
    <header className="page-header" id="top">
      <div className="page-header-inner">
        <DerivedText as="p" className="context-line" d={h.context} />
        <h1 tabIndex={-1} data-focus-target>
          <DerivedText d={h.title} />
        </h1>
        <p className="duration">
          <Icon name="clock" />
          <DerivedText d={h.duration} />
        </p>
        <div className="objectives">
          <DerivedText as="p" className="objectives-intro" d={h.objectivesIntro} />
          <ul>
            {h.objectives.map((o, i) => (
              <DerivedText key={i} as="li" d={o} />
            ))}
          </ul>
        </div>
        <p className="privacy-line">
          <Icon name="lock" />
          <DerivedText d={h.privacy} />
        </p>
      </div>
    </header>
  );
}

/**
 * Ermittelt flüchtig (nur im Arbeitsspeicher), welcher Abschnitt gerade im Blick ist
 * und welche Abschnitte bis zum Ende gesehen wurden. Keine Speicherung, kein Tracking.
 */
export function useScrollSpy(anchors: string[]) {
  const [current, setCurrent] = useState<string | null>(null);
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const key = anchors.join('|');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const sections = anchors.map((a) => document.getElementById(a)).filter((el): el is HTMLElement => !!el);
    const currentObs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    const seenObs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = (e.target as HTMLElement).dataset.seenFor;
        if (id) setSeen((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
      }
    });
    sections.forEach((s) => {
      currentObs.observe(s);
      const foot = s.querySelector<HTMLElement>('.module-foot');
      if (foot) {
        foot.dataset.seenFor = s.id;
        seenObs.observe(foot);
      }
    });
    return () => {
      currentObs.disconnect();
      seenObs.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { current, seen };
}

type NavItem = { anchor: string; parsed: ParsedModule };

export function SectionNav({ items, current, seen }: { items: NavItem[]; current: string | null; seen: Set<string> }) {
  const [open, setOpen] = useState(false);
  const idx = items.findIndex((it) => it.anchor === current);
  const currentItem = idx >= 0 ? items[idx] : null;
  const title = (p: ParsedModule) => (p.ok ? p.module.shortTitle : { id: 'E-30', text: p.title });

  return (
    <nav className="section-nav" aria-label={ui('navLabel').text} data-derived-label="E-30">
      <div className="section-nav-inner">
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="section-nav-list"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav-toggle-text">
            {currentItem ? (
              <>
                <DerivedText d={ui('youAreHere')} className="nav-here" />
                <span className="nav-toggle-current">
                  {idx + 1} · <DerivedText d={title(currentItem.parsed)} />
                </span>
              </>
            ) : (
              <DerivedText d={ui('navLabel')} />
            )}
          </span>
          <span className="visually-hidden">
            {' – '}
            <DerivedText d={ui(open ? 'navToggleHide' : 'navToggleShow')} />
          </span>
          <Icon name="chevronDown" className="nav-toggle-chevron" />
        </button>
        <ol id="section-nav-list" className={`nav-list${open ? ' is-open' : ''}`}>
          {items.map((it, i) => {
            const isCurrent = it.anchor === current;
            const typeKey = it.parsed.ok ? it.parsed.module.typeKey : 'lesen';
            return (
              <li key={it.anchor} className={`${isCurrent ? 'is-current' : ''}${seen.has(it.anchor) ? ' is-seen' : ''}`}>
                <a
                  href={`#${it.anchor}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    // Liste zuerst schließen, damit sich das Layout vor dem Sprung nicht mehr verschiebt.
                    flushSync(() => setOpen(false));
                    jumpTo(it.anchor);
                  }}
                >
                  <span className="nav-num">{i + 1}</span>
                  <Icon name={typeKey} className="nav-icon" />
                  <DerivedText d={title(it.parsed)} className="nav-title" />
                  {seen.has(it.anchor) && (
                    <span className="nav-seen">
                      <Icon name="check" />
                      <DerivedText d={ui('seen')} className="visually-hidden" />
                    </span>
                  )}
                  {isCurrent && <DerivedText d={ui('youAreHere')} className="visually-hidden" />}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

export function Closing() {
  const c = unit.closing;
  return (
    <section id="abschluss" className="closing" aria-labelledby="abschluss-text" tabIndex={-1}>
      <DerivedText as="p" id="abschluss-text" className="closing-text" d={c.text} />
      <p className="to-top">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            jumpTo('top');
          }}
        >
          <Icon name="arrowUp" />
          <DerivedText d={ui('toTop')} />
        </a>
      </p>
    </section>
  );
}
