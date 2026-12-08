import masterDoc from './source.json';
import unitJson from './unit.json';
import { Unit, UnitModule, type Block, type Derived } from './schema';


export class SourceLineError extends Error {}

/** Liefert eine nicht leere Originalzeile oder wirft einen Fehler (fängt die Fehlergrenze des Moduls ab). */
export function getLine(n: number, lines: string[] = masterDoc.lines): string {
  if (!Number.isInteger(n) || n < 1 || n > lines.length) {
    throw new SourceLineError(`Zeile ${n} existiert im Master-Doc nicht.`);
  }
  const text = lines[n - 1];
  if (text.trim() === '') {
    throw new SourceLineError(`Zeile ${n} ist leer und kann nicht als Inhalt dienen.`);
  }
  return text;
}

export const unit = Unit.parse(unitJson);

export type ParsedModule =
  | { ok: true; module: UnitModule }
  | { ok: false; id: string; anchor: string; title: string; issues: string[] };

/** Prüft jedes Modul einzeln, damit ein fehlerhaftes Modul den Rest der Seite nicht verhindert. */
export function parseModule(raw: unknown, index: number): ParsedModule {
  const result = UnitModule.safeParse(raw);
  if (result.success) return { ok: true, module: result.data };
  const r = (raw ?? {}) as Record<string, unknown>;
  const title = (r.title as Derived | undefined)?.text ?? `Abschnitt ${index + 1}`;
  return {
    ok: false,
    id: typeof r.id === 'string' ? r.id : `M${index + 1}`,
    anchor: typeof r.anchor === 'string' ? r.anchor : `m${index + 1}`,
    title,
    issues: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
  };
}

export const modules: ParsedModule[] = unit.modules.map(parseModule);

/** UI-Mikrotext mit E-Kennung; {platzhalter} werden ersetzt. */
export function ui(key: string, vars: Record<string, string | number> = {}): Derived {
  const entry = unit.ui[key];
  if (!entry) return { id: 'E-30', text: key };
  return { id: entry.id, text: fill(entry.text, vars) };
}

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

function blockLines(b: Block): number[] {
  switch (b.kind) {
    case 'heading':
    case 'paragraph':
    case 'figure':
      return [b.line];
    case 'list':
    case 'verse':
    case 'cards':
      return b.lines;
  }
}

/** Alle Originalzeilen, die ein Modul als Hauptinhalt anzeigt (für Abdeckungsprüfungen). */
export function moduleLines(m: UnitModule): number[] {
  switch (m.form) {
    case 'text':
      if (m.variant === 'profile') {
        return [
          m.titleLine,
          m.summary.headingLine,
          ...m.summary.lines,
          m.reach.headingLine,
          ...m.reach.lines,
          ...m.scales.flatMap((s) => [s.headingLine, s.valueLine]),
          m.keywords.headingLine,
          m.keywords.line,
          ...m.more.blocks.flatMap(blockLines),
        ];
      }
      if (m.variant === 'blocks') return m.blocks.flatMap(blockLines);
      return [m.headingLine, ...m.items.flatMap((i) => [i.titleLine, ...i.blocks.flatMap(blockLines)])];
    case 'video':
      return m.transcript.flatMap(blockLines);
    case 'interactive-graphic':
      return m.stations.map((s) => s.line);
    case 'flipcards': {
      const headings = new Set<number>();
      const lines: number[] = [m.headingLine];
      for (const c of m.cards) {
        if (c.section.first) headings.add(c.section.headingLine);
        lines.push(...c.blocks.flatMap(blockLines));
      }
      return [...lines, ...headings];
    }
    case 'reflection':
      return m.blocks.flatMap(blockLines);
  }
}
