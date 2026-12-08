import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ui } from '../content';
import type { Derived, ReflectionModule } from '../content/schema';
import { jumpTo } from '../components/Frame';
import { Icon } from '../components/Icon';
import { Blocks, DerivedText } from '../components/Text';

type Prompt = ReflectionModule['prompts'][number];

function PromptText({ p }: { p: Prompt }): ReactNode {
  if (!p.link) return <DerivedText d={p.prompt} />;
  const at = p.prompt.text.indexOf(p.link.label);
  if (at < 0) return <DerivedText d={p.prompt} />;
  const anchor = p.link.anchor;
  return (
    <DerivedText d={p.prompt}>
      {p.prompt.text.slice(0, at)}
      <a
        href={`#${anchor}`}
        onClick={(e) => {
          e.preventDefault();
          jumpTo(anchor);
        }}
      >
        {p.link.label}
      </a>
      {p.prompt.text.slice(at + p.link.label.length)}
    </DerivedText>
  );
}

/** Text für Kopieren und Export (nur auf ausdrücklichen Wunsch der Lernenden). */
export function composeNotes(prompts: Prompt[], notes: string[]): string {
  const parts = [ui('fileHeader').text, ''];
  prompts.forEach((p, i) => {
    parts.push(`${i + 1}. ${p.prompt.text}`);
    parts.push(notes[i]?.trim() ? notes[i].trim() : ui('emptyAnswer').text);
    parts.push('');
  });
  return parts.join('\n');
}

/**
 * M7 – Reflexion. Notizen liegen ausschließlich im Arbeitsspeicher (React-State):
 * kein localStorage, kein sessionStorage, keine Netzwerkanfrage. Kopieren und Export nur auf Klick.
 */
export function ReflectionModuleView({ module: m }: { module: ReflectionModule }) {
  const base = useId();
  const [notes, setNotes] = useState<string[]>(() => m.prompts.map(() => ''));
  const [status, setStatus] = useState<Derived | null>(null);
  const [confirming, setConfirming] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const clearRef = useRef<HTMLButtonElement>(null);
  const firstFieldRef = useRef<HTMLTextAreaElement>(null);
  const hasNotes = notes.some((t) => t.trim() !== '');

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  const copy = async () => {
    if (!hasNotes) return setStatus(ui('nothingYet'));
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(composeNotes(m.prompts, notes));
      setStatus(ui('copied'));
    } catch {
      setStatus(ui('copyFailed'));
    }
  };

  const save = () => {
    if (!hasNotes) return setStatus(ui('nothingYet'));
    const blob = new Blob([composeNotes(m.prompts, notes)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = ui('fileName').text;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus(ui('saved'));
  };

  const askClear = () => {
    if (!hasNotes) return setStatus(ui('nothingYet'));
    setStatus(null);
    setConfirming(true);
  };

  const confirmClear = () => {
    setNotes(m.prompts.map(() => ''));
    setConfirming(false);
    setStatus(ui('cleared'));
    firstFieldRef.current?.focus();
  };

  const cancelClear = () => {
    setConfirming(false);
    clearRef.current?.focus();
  };

  return (
    <div className="reflection-module">
      <Blocks blocks={m.blocks} headingLevel={3} />
      <div className="reflection-box">
        <h3 className="reflection-heading">
          <Icon name="reflexion" />
          <DerivedText d={ui('reflectionHeading')} />
        </h3>
        <p className="privacy-note">
          <Icon name="lock" />
          <DerivedText d={m.privacy} />
        </p>
        {m.prompts.map((p, i) => (
          <div className="prompt" key={i}>
            <label htmlFor={`${base}-note-${i}`} className="prompt-label">
              <span className="prompt-num" aria-hidden="true">
                {i + 1}
              </span>
              <PromptText p={p} />
            </label>
            <textarea
              id={`${base}-note-${i}`}
              ref={i === 0 ? firstFieldRef : undefined}
              rows={4}
              value={notes[i]}
              autoComplete="off"
              spellCheck
              onChange={(e) => {
                const value = e.target.value;
                setNotes((prev) => prev.map((t, j) => (j === i ? value : t)));
                setStatus(null);
              }}
            />
          </div>
        ))}
        <div className="reflection-actions">
          <button type="button" className="button" onClick={copy}>
            <Icon name="copy" />
            <DerivedText d={ui('copy')} />
          </button>
          <button type="button" className="button" onClick={save}>
            <Icon name="download" />
            <DerivedText d={ui('save')} />
          </button>
          <button type="button" className="button button-danger" ref={clearRef} onClick={askClear} aria-expanded={confirming}>
            <Icon name="trash" />
            <DerivedText d={ui('clear')} />
          </button>
        </div>
        {confirming && (
          <div
            className="confirm"
            role="group"
            aria-labelledby={`${base}-confirm`}
            onKeyDown={(e) => {
              if (e.key === 'Escape') cancelClear();
            }}
          >
            <DerivedText as="p" id={`${base}-confirm`} d={ui('clearConfirm')} />
            <div className="confirm-actions">
              <button type="button" className="button button-danger" onClick={confirmClear}>
                <DerivedText d={ui('confirmYes')} />
              </button>
              <button type="button" className="button" ref={cancelRef} onClick={cancelClear}>
                <DerivedText d={ui('confirmNo')} />
              </button>
            </div>
          </div>
        )}
        <p className="status" role="status" aria-live="polite">
          {status && <DerivedText d={status} />}
        </p>
      </div>
    </div>
  );
}
