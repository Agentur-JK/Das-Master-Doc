import { useEffect } from 'react';
import { modules as parsed, ui } from './content';
import { Closing, PageHeader, SectionNav, useScrollSpy } from './components/Page';
import { ErrorCard, ModuleErrorBoundary, ModuleFrame, jumpTo } from './components/Frame';
import { DerivedText } from './components/Text';
import { ModuleRenderer } from './modules/ModuleRenderer';

/** Eine einzige, vertikal scrollbare Seite: Orientierungsebene + sieben Module untereinander. */
export function App() {
  const anchors = parsed.map((p) => (p.ok ? p.module.anchor : p.anchor));
  const { current, seen } = useScrollSpy(anchors);
  const total = parsed.length;

  // Direktlink mit Modulanker (Lesezeichen, geteilte Adresse, Neuladen): Die Module entstehen erst per Skript,
  // deshalb findet der Browser den Anker beim Laden nicht. Der Sprung wird nach dem ersten Rendern nachgeholt.
  useEffect(() => {
    const target = decodeURIComponent(window.location.hash.slice(1));
    if ([...anchors, 'abschluss'].includes(target)) jumpTo(target, { instant: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <a className="skip-link" href="#inhalt">
        <DerivedText d={ui('skipLink')} />
      </a>
      <PageHeader />
      <SectionNav items={parsed.map((p, i) => ({ anchor: anchors[i], parsed: p }))} current={current} seen={seen} />
      <main id="inhalt" tabIndex={-1}>
        {parsed.map((p, i) => {
          const nextAnchor = anchors[i + 1] ?? 'abschluss';
          if (!p.ok) {
            return (
              <div className="step" key={p.anchor}>
                <ErrorCard anchor={p.anchor} title={p.title} detail={p.issues.join('\n')} />
              </div>
            );
          }
          const m = p.module;
          return (
            <div className="step" key={m.anchor}>
              <DerivedText as="p" className="bridge" d={m.bridge} />
              <ModuleErrorBoundary anchor={m.anchor} title={m.title.text}>
                <ModuleFrame module={m} index={i} total={total} nextAnchor={nextAnchor} isLast={i === total - 1}>
                  <ModuleRenderer module={m} />
                </ModuleFrame>
              </ModuleErrorBoundary>
            </div>
          );
        })}
        <Closing />
      </main>
    </>
  );
}
