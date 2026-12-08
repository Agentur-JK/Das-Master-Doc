import { Fragment, type ElementType, type ReactNode } from 'react';
import { getLine, ui } from '../content';
import type { Block, Derived } from '../content/schema';
import { Icon } from './Icon';

type LineProps = {
  n: number;
  as?: ElementType;
  className?: string;
  id?: string;
  /** Darstellung des unveränderten Zeilentexts; der Textinhalt muss dem Original entsprechen. */
  render?: (text: string) => ReactNode;
};

/** Ein durch Leerzeichen begrenztes Wort, das einen Dateinamen enthält (z. B. „(„Protokoll_…_Version.pdf“).“). */
const FILE_WORD =
  /\S*[\p{L}\p{N}][\p{L}\p{N}_-]*\.(?:pdf|png|jpe?g|gif|svg|webp|txt|md|csv|zip|html?|docx?|xlsx?|pptx?|odt|ods|odp)(?![\p{L}\p{N}])\S*/giu;

/**
 * Dateinamen vor automatischer Silbentrennung und Umbruch an beliebiger Stelle schützen.
 * Der Name bleibt als Einheit zusammen; nur wenn er breiter als die Zeile ist, bricht er vor einem
 * vorhandenen Binde- oder Unterstrich um. Es wird kein Zeichen eingefügt (`<wbr>` hat keinen Textinhalt).
 */
export function protectFileNames(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(FILE_WORD)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    out.push(
      <span key={start} className="filename">
        {m[0].split(/(?=[-_])/).map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <wbr />}
            <span className="filename-part">{part}</span>
          </Fragment>
        ))}
      </span>,
    );
    last = start + m[0].length;
  }
  if (out.length === 0) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * Originalzeile aus dem Master-Doc. `data-line` erlaubt den zeichengenauen Abgleich:
 * Der Textinhalt des Elements muss immer exakt der Quellzeile entsprechen.
 */
export function Line({ n, as: Tag = 'p', className, id, render }: LineProps) {
  const text = getLine(n);
  return (
    <Tag data-line={n} className={className} id={id}>
      {render ? render(text) : protectFileNames(text)}
    </Tag>
  );
}

type DerivedProps = { d: Derived; as?: ElementType; className?: string; id?: string; children?: ReactNode };

/** Abgeleiteter (neu formulierter) Text mit E-Kennung aus dem Freigaberegister. */
export function DerivedText({ d, as: Tag = 'span', className, id, children }: DerivedProps) {
  return (
    <Tag data-derived={d.id} className={className} id={id}>
      {children ?? protectFileNames(d.text)}
    </Tag>
  );
}

/** Fettsatz des Begriffs vor dem ersten Doppelpunkt – reine Typografie, Text bleibt identisch. */
export function boldBeforeColon(text: string): ReactNode {
  const i = text.indexOf(':');
  if (i < 0) return text;
  return (
    <>
      <strong>{text.slice(0, i + 1)}</strong>
      {protectFileNames(text.slice(i + 1))}
    </>
  );
}

type BlocksProps = { blocks: Block[]; headingLevel?: 3 | 4 | 5 };

export function Blocks({ blocks, headingLevel = 3 }: BlocksProps) {
  const H = `h${headingLevel}` as ElementType;
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading':
            return <Line key={i} n={b.line} as={H} className="src-heading" />;
          case 'paragraph':
            return <Line key={i} n={b.line} />;
          case 'list':
            return (
              <ul key={i} className="src-list">
                {b.lines.map((n) => (
                  <Line key={n} n={n} as="li" />
                ))}
              </ul>
            );
          case 'verse':
            return (
              <div key={i} className="src-verse">
                {b.lines.map((n) => (
                  <Line key={n} n={n} as="span" className="src-verse-line" />
                ))}
              </div>
            );
          case 'cards':
            return (
              <ul key={i} className="src-cards">
                {b.lines.map((n) => (
                  <li key={n} className="src-card">
                    <Line n={n} render={boldBeforeColon} />
                  </li>
                ))}
              </ul>
            );
          case 'figure':
            return (
              <figure key={i} className="figure-placeholder">
                <div className="figure-placeholder-box">
                  <DerivedText d={ui('placeholderBadge')} className="badge badge-placeholder" />
                  <Icon name="image" />
                  <DerivedText d={ui('figureMissing')} className="figure-placeholder-name" />
                  <DerivedText d={b.placeholder} className="figure-placeholder-text" />
                </div>
                <figcaption>
                  <Line n={b.line} as="span" />
                </figcaption>
              </figure>
            );
        }
      })}
    </>
  );
}
