import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ui } from '../content';
import type { UnitModule } from '../content/schema';
import { Icon } from './Icon';
import { DerivedText } from './Text';

/**
 * Springt zu einem Anker auf der Seite und setzt den Fokus auf dessen Überschrift.
 * `instant`: ohne Scroll-Animation (z. B. beim Öffnen eines Direktlinks).
 */
export function jumpTo(anchor: string, { instant = false }: { instant?: boolean } = {}) {
  const el = document.getElementById(anchor);
  if (!el) return;
  const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView?.({ behavior: reduce || instant ? 'auto' : 'smooth', block: 'start' });
  const target = el.querySelector<HTMLElement>('[data-focus-target]') ?? el;
  target.focus({ preventScroll: true });
  if (typeof history !== 'undefined') history.replaceState(null, '', `#${anchor}`);
}

type FrameProps = {
  module: UnitModule;
  index: number;
  total: number;
  nextAnchor: string;
  isLast: boolean;
  children: ReactNode;
};

/** Gemeinsamer Rahmen der Lernobjekt-Ebene: Typ-Label, Titel, Quellenzeile, Weiter-Sprung. */
export function ModuleFrame({ module: m, index, total, nextAnchor, isLast, children }: FrameProps) {
  const titleId = `${m.anchor}-title`;
  const formAttr = m.form === 'text' ? `text/${m.variant}` : m.form;
  return (
    <section
      id={m.anchor}
      className={`module module-${m.typeKey}`}
      aria-labelledby={titleId}
      data-module={m.id}
      data-form={formAttr}
      data-source={`${m.source.from}-${m.source.to}`}
    >
      <header className="module-head">
        <p className="module-meta">
          <span className="type-label">
            <Icon name={m.typeKey} />
            <DerivedText d={ui(`type.${m.typeKey}`)} />
          </span>
          <DerivedText d={ui('sectionOf', { n: index + 1, total })} className="module-count" />
          {m.optional && <DerivedText d={ui('optional')} className="badge badge-optional" />}
        </p>
        <h2 id={titleId} className="module-title" tabIndex={-1} data-focus-target>
          <DerivedText d={m.title} />
        </h2>
      </header>
      <div className="module-body">{children}</div>
      <footer className="module-foot">
        <DerivedText as="p" className="source-line" d={ui('sourceLine', { from: m.source.from, to: m.source.to })} />
        <a
          className="next-link"
          href={`#${nextAnchor}`}
          onClick={(e) => {
            e.preventDefault();
            jumpTo(nextAnchor);
          }}
        >
          <DerivedText d={ui(isLast ? 'toClosing' : 'nextSection')} />
          <Icon name="arrowRight" />
        </a>
      </footer>
    </section>
  );
}

export function ErrorCard({ anchor, title, detail }: { anchor: string; title: string; detail?: string }) {
  return (
    <section id={anchor} className="module module-error" aria-labelledby={`${anchor}-title`} data-module-error>
      <h2 id={`${anchor}-title`} className="module-title" tabIndex={-1} data-focus-target>
        {title}
      </h2>
      <p role="alert" className="error-text">
        <DerivedText d={ui('errorModule')} />
      </p>
      {detail && import.meta.env.DEV && <pre className="error-detail">{detail}</pre>}
    </section>
  );
}

type BoundaryProps = { anchor: string; title: string; children: ReactNode };
type BoundaryState = { error: Error | null };

/** Fehlergrenze je Modul: Ein Fehler in einem Modul lässt den Rest der Seite nutzbar. */
export class ModuleErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.warn('[Modulfehler]', error.message, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return <ErrorCard anchor={this.props.anchor} title={this.props.title} detail={this.state.error.message} />;
    }
    return this.props.children;
  }
}
