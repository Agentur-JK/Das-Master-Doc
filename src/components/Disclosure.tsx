import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

type Props = {
  label: ReactNode;
  children: ReactNode;
  /** kontrollierter Zustand (optional) */
  open?: boolean;
  defaultOpen?: boolean;
  onToggle?: (open: boolean) => void;
  headingLevel?: 2 | 3 | 4 | 5;
  className?: string;
};

/**
 * Auf-/Zuklappbarer Bereich: echter Button mit `aria-expanded`.
 * Geschlossene Inhalte bleiben im DOM (`hidden="until-found"`), damit die Browser-Suche sie findet;
 * ein Treffer öffnet den Bereich automatisch.
 */
export function Disclosure({ label, children, open: controlled, defaultOpen = false, onToggle, headingLevel, className }: Props) {
  const [internal, setInternal] = useState(defaultOpen);
  const open = controlled ?? internal;
  const regionId = useId();
  const regionRef = useRef<HTMLDivElement>(null);

  const set = (value: boolean) => {
    if (controlled === undefined) setInternal(value);
    onToggle?.(value);
  };
  const setRef = useRef(set);
  setRef.current = set;

  useLayoutEffect(() => {
    const el = regionRef.current;
    if (!el) return;
    if (open) el.removeAttribute('hidden');
    else el.setAttribute('hidden', 'until-found');
  }, [open]);

  useEffect(() => {
    const el = regionRef.current;
    if (!el) return;
    const onMatch = () => setRef.current(true);
    el.addEventListener('beforematch', onMatch);
    return () => el.removeEventListener('beforematch', onMatch);
  }, []);

  const button = (
    <button
      type="button"
      className="disclosure-button"
      aria-expanded={open}
      aria-controls={regionId}
      onClick={() => set(!open)}
    >
      <span className="disclosure-label">{label}</span>
      <Icon name="chevronDown" className="disclosure-chevron" />
    </button>
  );
  const Heading = headingLevel ? (`h${headingLevel}` as const) : null;

  return (
    <div className={`disclosure${open ? ' is-open' : ''}${className ? ` ${className}` : ''}`}>
      {Heading ? <Heading className="disclosure-heading">{button}</Heading> : button}
      <div id={regionId} ref={regionRef} className="disclosure-region">
        {children}
      </div>
    </div>
  );
}
