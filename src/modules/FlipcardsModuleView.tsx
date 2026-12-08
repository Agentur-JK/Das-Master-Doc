import { useEffect, useRef, useState } from 'react';
import { getLine, ui } from '../content';
import type { FlipcardsModule } from '../content/schema';
import { Icon } from '../components/Icon';
import { Blocks, DerivedText, Line } from '../components/Text';

type Focus = null | 'face' | 'prev' | 'next';

/**
 * M5 – Interaktive Lernkarten wie die beobachteten Karteikarten:
 * „Umdrehen“ in beide Richtungen, Zähler, Pfeile an den Enden ausgeblendet,
 * „Wiederholen“ nach dem Umdrehen der letzten Karte. Keine Antwortauswahl, keine Punkte, nichts gespeichert.
 */
export function FlipcardsModuleView({ module: m }: { module: FlipcardsModule }) {
  const n = m.cards.length;
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [lastFlipped, setLastFlipped] = useState(false);
  const [linear, setLinear] = useState(false);
  const [animate, setAnimate] = useState(false);
  const frontRefs = useRef<(HTMLDivElement | null)[]>([]);
  const backRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const repeatRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<Focus>(null);
  const [focusTick, setFocusTick] = useState(0);

  useEffect(() => {
    const f = pendingFocus.current;
    pendingFocus.current = null;
    if (!f) return;
    const face = (flipped ? backRefs : frontRefs).current[index];
    if (f === 'face') face?.focus();
    if (f === 'prev') (prevRef.current ?? face)?.focus();
    if (f === 'next') (nextRef.current ?? face)?.focus();
  }, [index, flipped, focusTick]);

  const request = (f: Focus) => {
    setAnimate(true);
    pendingFocus.current = f;
    setFocusTick((t) => t + 1);
  };

  const flip = () => {
    const next = !flipped;
    setFlipped(next);
    if (next && index === n - 1) setLastFlipped(true);
    request('face');
  };

  const goTo = (i: number, focus: Focus) => {
    setIndex(i);
    setFlipped(false);
    setLastFlipped(false);
    request(focus);
  };

  const repeat = () => goTo(0, 'face');
  const showRepeat = index === n - 1 && lastFlipped;

  return (
    <div className={`flipcards${linear ? ' is-linear' : ''}`}>
      <Line n={m.headingLine} as="h3" className="src-heading" />
      {!linear && (
        <p className="hint">
          <DerivedText d={m.hint} />
        </p>
      )}
      <div className="card-stage" data-animate={animate || undefined}>
        {m.cards.map((c, i) => {
          const current = i === index;
          const showFront = linear || (current && !flipped);
          const showBack = linear || (current && flipped);
          return (
            <article
              key={i}
              className="flipcard"
              hidden={!linear && !current}
              aria-label={ui('cardCounter', { n: i + 1, total: n }).text}
              data-derived-label={ui('cardCounter').id}
              data-card={i + 1}
            >
              <div className="face face-front" hidden={!showFront}>
                <DerivedText as="p" className="face-label" d={ui('situation')} />
                <div
                  className="face-text"
                  tabIndex={-1}
                  ref={(el) => {
                    frontRefs.current[i] = el;
                  }}
                >
                  <DerivedText as="p" d={c.front} />
                </div>
              </div>
              <div className="face face-back" hidden={!showBack}>
                <DerivedText as="p" className="face-label" d={ui('answer')} />
                <div
                  className="face-text"
                  tabIndex={-1}
                  ref={(el) => {
                    backRefs.current[i] = el;
                  }}
                >
                  {c.section.first ? (
                    <Line n={c.section.headingLine} as="h4" className="card-section" />
                  ) : (
                    <DerivedText
                      as="p"
                      className="card-section is-continuation"
                      d={ui('continuation', { name: getLine(c.section.headingLine) })}
                    />
                  )}
                  <Blocks blocks={c.blocks} headingLevel={5} />
                </div>
              </div>
              {!linear && (
                <button type="button" className="button flip-button" onClick={flip}>
                  <Icon name="flip" />
                  <DerivedText d={ui('flip')} />
                </button>
              )}
            </article>
          );
        })}
      </div>

      {!linear && (
        <div className="stepper">
          <div className="stepper-slot">
            {index > 0 && (
              <button ref={prevRef} type="button" className="button" onClick={() => goTo(index - 1, 'prev')}>
                <Icon name="arrowLeft" />
                <DerivedText d={ui('prev')} />
              </button>
            )}
          </div>
          <p className="counter" aria-live="polite">
            <DerivedText d={ui('cardCounter', { n: index + 1, total: n })} />
          </p>
          <div className="stepper-slot stepper-slot-end">
            {index < n - 1 ? (
              <button ref={nextRef} type="button" className="button button-primary" onClick={() => goTo(index + 1, 'next')}>
                <DerivedText d={ui('next')} />
                <Icon name="arrowRight" />
              </button>
            ) : (
              showRepeat && (
                <button ref={repeatRef} type="button" className="button button-primary" onClick={repeat}>
                  <Icon name="repeat" />
                  <DerivedText d={ui('repeat')} />
                </button>
              )
            )}
          </div>
        </div>
      )}

      <div className="module-tools">
        <button
          type="button"
          className="button button-quiet"
          onClick={() => {
            setLinear((v) => !v);
            setFlipped(false);
          }}
        >
          <Icon name={linear ? 'ausprobieren' : 'list'} />
          <DerivedText d={ui(linear ? 'linearHide' : 'linearShow')} />
        </button>
      </div>
    </div>
  );
}
