import { z } from 'zod';

/**
 * Inhaltsschema der Lerneinheit.
 * - Originaltext wird ausschließlich über Zeilennummern des Master-Docs referenziert.
 * - Jeder neu formulierte Text ist ein `Derived` mit E-Kennung aus dem Freigaberegister
 *   (planning/STORYBOARD.md, Abschnitt 7).
 */

export const derivedIdPattern = /^E-\d{2}(\.\d{1,2})?$/;

export const Derived = z.object({
  id: z.string().regex(derivedIdPattern, 'E-Kennung erwartet (z. B. E-07 oder E-21.3)'),
  text: z.string().min(1),
});
export type Derived = z.infer<typeof Derived>;

const LineNo = z.number().int().min(1);

export const LineRange = z
  .object({ from: LineNo, to: LineNo })
  .refine((r) => r.to >= r.from, 'Zeilenbereich: „to“ muss ≥ „from“ sein');

/** Bausteine für Originaltext. */
export const Block = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('heading'), line: LineNo }),
  z.object({ kind: z.literal('paragraph'), line: LineNo }),
  z.object({ kind: z.literal('list'), lines: z.array(LineNo).min(1) }),
  z.object({ kind: z.literal('verse'), lines: z.array(LineNo).min(1) }),
  z.object({ kind: z.literal('cards'), lines: z.array(LineNo).min(1) }),
  z.object({ kind: z.literal('figure'), line: LineNo, placeholder: Derived }),
]);
export type Block = z.infer<typeof Block>;

export const TypeKey = z.enum(['lesen', 'video', 'entdecken', 'ausprobieren', 'vertiefung', 'reflexion']);
export type TypeKey = z.infer<typeof TypeKey>;

const moduleBase = {
  id: z.string().regex(/^M\d$/),
  anchor: z.string().regex(/^[a-z0-9-]+$/),
  typeKey: TypeKey,
  title: Derived,
  shortTitle: Derived,
  source: LineRange,
  objectives: z.array(z.string().regex(/^LZ-\d$/)).min(1),
  conceptIds: z.array(z.string()).min(1),
  bridge: Derived,
  optional: z.boolean().default(false),
};

/** M1 – Text (Steckbrief) */
export const ProfileModule = z.object({
  ...moduleBase,
  form: z.literal('text'),
  variant: z.literal('profile'),
  titleLine: LineNo,
  summary: z.object({ headingLine: LineNo, lines: z.array(LineNo).min(1) }),
  reach: z.object({ headingLine: LineNo, lines: z.array(LineNo).min(1) }),
  scales: z
    .array(
      z.object({
        headingLine: LineNo,
        valueLine: LineNo,
        from: z.number().min(0),
        to: z.number().min(0),
        max: z.number().positive(),
      }),
    )
    .min(1),
  keywords: z.object({ headingLine: LineNo, line: LineNo }),
  more: z.object({ label: Derived, note: Derived, blocks: z.array(Block).min(1) }),
});

/** M3 und M6 – Text */
export const BlocksModule = z.object({
  ...moduleBase,
  form: z.literal('text'),
  variant: z.literal('blocks'),
  blocks: z.array(Block).min(1),
});

export const AccordionModule = z.object({
  ...moduleBase,
  form: z.literal('text'),
  variant: z.literal('accordion'),
  headingLine: LineNo,
  items: z.array(z.object({ titleLine: LineNo, blocks: z.array(Block).min(1) })).min(1),
});

/** M2 – Video */
export const VideoModule = z.object({
  ...moduleBase,
  form: z.literal('video'),
  media: z.object({
    id: z.string(),
    status: z.enum(['placeholder', 'integrated']),
    src: z.string().nullable(),
    poster: z.string().nullable(),
    captions: z.string().nullable(),
  }),
  placeholderText: Derived,
  transcript: z.array(Block).min(1),
});

/** M4 – Interaktive Grafik */
export const SchemaArea = z.enum(['page', 'menu', 'agreements', 'parking', 'next', 'template', 'sessions', 'cursors']);
export const GraphicModule = z.object({
  ...moduleBase,
  form: z.literal('interactive-graphic'),
  hint: Derived,
  alt: Derived,
  stations: z
    .array(z.object({ area: SchemaArea, title: Derived, label: Derived, line: LineNo }))
    .min(1),
  dateLabel: Derived,
});

/** M5 – Interaktive Lernkarten */
export const FlipcardsModule = z.object({
  ...moduleBase,
  form: z.literal('flipcards'),
  hint: Derived,
  headingLine: LineNo,
  cards: z
    .array(
      z.object({
        front: Derived,
        section: z.object({ headingLine: LineNo, first: z.boolean() }),
        blocks: z.array(Block).min(1),
      }),
    )
    .min(1),
});

/** M7 – Reflexion */
export const ReflectionModule = z.object({
  ...moduleBase,
  form: z.literal('reflection'),
  blocks: z.array(Block).min(1),
  prompts: z
    .array(z.object({ prompt: Derived, link: z.object({ label: z.string(), anchor: z.string() }).optional() }))
    .min(1),
  privacy: Derived,
});

export const UnitModule = z.union([
  ProfileModule,
  BlocksModule,
  AccordionModule,
  VideoModule,
  GraphicModule,
  FlipcardsModule,
  ReflectionModule,
]);
export type UnitModule = z.infer<typeof UnitModule>;
export type ProfileModule = z.infer<typeof ProfileModule>;
export type BlocksModule = z.infer<typeof BlocksModule>;
export type AccordionModule = z.infer<typeof AccordionModule>;
export type VideoModule = z.infer<typeof VideoModule>;
export type GraphicModule = z.infer<typeof GraphicModule>;
export type FlipcardsModule = z.infer<typeof FlipcardsModule>;
export type ReflectionModule = z.infer<typeof ReflectionModule>;

export const Header = z.object({
  context: Derived,
  title: Derived,
  duration: Derived,
  objectivesIntro: Derived,
  objectives: z.array(Derived).min(1),
  privacy: Derived,
});

export const Closing = z.object({
  text: Derived,
});

/** UI-Mikrotexte (E-27 Reflexion, E-30 übrige). Platzhalter in {geschweiften Klammern}. */
export const Ui = z.record(z.string(), Derived);

export const Unit = z.object({
  header: Header,
  modules: z.array(z.unknown()).min(1),
  closing: Closing,
  ui: Ui,
});
export type Unit = z.infer<typeof Unit>;
