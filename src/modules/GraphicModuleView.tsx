import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ui } from '../content';
import type { Derived, GraphicModule } from '../content/schema';
import { Icon } from '../components/Icon';
import { DerivedText, Line } from '../components/Text';

type Area = GraphicModule['stations'][number]['area'];

/** Gleicher Wortlaut, abgesehen von Anführungszeichen, Groß-/Kleinschreibung und Leerraum? */
const sameWording = (a: string, b: string) => {
  const norm = (t: string) => t.replace(/[„“”"‚‘’']/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  return norm(a) === norm(b);
};

/** Dekorative Miniaturen im Doc-Schema (eigene Gestaltung, aria-hidden). */
function AreaArt({ area, dateLabel }: { area: Area; dateLabel: Derived }) {
  switch (area) {
    case 'menu':
      return (
        <span className="art art-menu" aria-hidden="true">
          <Icon name="link" />
          <Icon name="link" />
          <Icon name="link" />
        </span>
      );
    case 'next':
      return (
        <span className="art art-next" aria-hidden="true">
          <DerivedText d={dateLabel} className="art-date" />
          <span className="bar" />
        </span>
      );
    case 'sessions':
      return (
        <span className="art art-sessions" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`session-row${i === 0 ? ' is-newest' : ''}`}>
              <DerivedText d={dateLabel} className="art-date" />
              <span className="bar" />
              <span className="cursor-mark" />
            </span>
          ))}
        </span>
      );
    case 'cursors':
      return (
        <span className="art art-cursors" aria-hidden="true">
          <span className="cursor-mark c1" />
          <span className="cursor-mark c2" />
          <span className="cursor-mark c3" />
        </span>
      );
    case 'page':
      return null;
    default:
      return (
        <span className={`art art-${area}`} aria-hidden="true">
          <span className="bar" />
          <span className="bar short" />
        </span>
      );
  }
}

type Focus = null | 'tab' | 'prev' | 'next';

/**
 * M4 – Interaktive Grafik: Stationen durch ein schematisches Master-Doc.
 * Vier Navigationswege wie im beobachteten Zeitstrahl: Zurück/Weiter, Bereich anklicken,
 * Pfeiltasten (Tab-Muster mit wanderndem Fokus), „Zurück zum Anfang“. Keine Bewertung, kein Speichern.
 */
export function GraphicModuleView({ module: m }: { module: GraphicModule }) {
  const n = m.stations.length;
  const [active, setActive] = useState(0);
  const [listMode, setListMode] = useState(false);
  const base = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<Focus>(null);

  const go = (i: number, focus: Focus) => {
    pendingFocus.current = focus;
    setActive(Math.max(0, Math.min(n - 1, i)));
  };

  useEffect(() => {
    const f = pendingFocus.current;
    pendingFocus.current = null;
    if (!f) return;
    if (f === 'tab') tabRefs.current[active]?.focus();
    // Verschwindet ein Pfeil-Button am Anfang/Ende, wandert der Fokus auf den Stationstext.
    if (f === 'prev') (prevRef.current ?? panelRefs.current[active])?.focus();
    if (f === 'next') (nextRef.current ?? panelRefs.current[active])?.focus();
  }, [active]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: n - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    go(keys[e.key], 'tab');
  };

  /** Auf schmalen Bildschirmen steht der Stationstext unter dem Schema: nach einem Klick sichtbar machen. */
  const revealPanelOnNarrowScreens = (i: number) => {
    if (typeof window.matchMedia !== 'function' || !window.matchMedia('(max-width: 759px)').matches) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => panelRefs.current[i]?.scrollIntoView?.({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }));
  };

  const current = m.stations[active];

  return (
    <div className={`graphic-module${listMode ? ' is-list' : ''}`}>
      <p className="hint">
        <DerivedText d={m.hint} />
      </p>
      <div className="graphic-layout">
        {!listMode && (
          <div className="doc-page" data-active-area={current.area}>
            <div
              role="tablist"
              aria-label={m.alt.text}
              data-derived-label={m.alt.id}
              aria-orientation="vertical"
              className="doc-tablist"
              onKeyDown={onKeyDown}
            >
              {m.stations.map((s, i) => (
                <button
                  key={s.area}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${base}-tab-${i}`}
                  aria-selected={i === active}
                  aria-controls={`${base}-panel-${i}`}
                  tabIndex={i === active ? 0 : -1}
                  className={`area area-${s.area}${i === active ? ' is-active' : ''}`}
                  onClick={() => {
                    go(i, null);
                    revealPanelOnNarrowScreens(i);
                  }}
                >
                  <span className="area-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="area-body">
                    <DerivedText d={s.label} className="area-label" />
                    <AreaArt area={s.area} dateLabel={m.dateLabel} />
                  </span>
                  {/* Stationstitel nur ergänzen, wenn er sich von der sichtbaren Beschriftung unterscheidet (B-1) */}
                  {!sameWording(s.label.text, s.title.text) && (
                    <span className="visually-hidden">
                      {' – '}
                      <DerivedText d={s.title} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="station-side">
          <div className="station-panels">
            {m.stations.map((s, i) => (
              <div
                key={s.area}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                id={`${base}-panel-${i}`}
                role={listMode ? undefined : 'tabpanel'}
                aria-labelledby={listMode ? undefined : `${base}-tab-${i}`}
                tabIndex={listMode ? undefined : 0}
                hidden={!listMode && i !== active}
                className="station-panel"
                data-station={i + 1}
              >
                <h3 className="station-title">
                  <span className="station-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <DerivedText d={s.title} />
                </h3>
                <Line n={s.line} className="station-text" />
              </div>
            ))}
          </div>

          {!listMode && (
            <div className="stepper">
              <div className="stepper-slot">
                {active > 0 && (
                  <button ref={prevRef} type="button" className="button" onClick={() => go(active - 1, 'prev')}>
                    <Icon name="arrowLeft" />
                    <DerivedText d={ui('prev')} />
                  </button>
                )}
              </div>
              <p className="counter" aria-live="polite">
                <DerivedText d={ui('stationCounter', { n: active + 1, total: n })} />
              </p>
              <div className="stepper-slot stepper-slot-end">
                {active < n - 1 && (
                  <button ref={nextRef} type="button" className="button button-primary" onClick={() => go(active + 1, 'next')}>
                    <DerivedText d={ui('nextWithTitle', { title: m.stations[active + 1].title.text })} />
                    <Icon name="arrowRight" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="module-tools">
        {!listMode && (
          <button type="button" className="button button-quiet" onClick={() => go(0, null)}>
            <Icon name="repeat" />
            <DerivedText d={ui('backToStart')} />
          </button>
        )}
        <button type="button" className="button button-quiet" onClick={() => setListMode((v) => !v)}>
          <Icon name={listMode ? 'grid' : 'list'} />
          <DerivedText d={ui(listMode ? 'graphicView' : 'listView')} />
        </button>
      </div>
    </div>
  );
}
