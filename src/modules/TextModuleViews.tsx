import { useState } from 'react';
import { ui } from '../content';
import type { AccordionModule, BlocksModule } from '../content/schema';
import { Disclosure } from '../components/Disclosure';
import { Blocks, DerivedText, Line } from '../components/Text';

/** M3 – Text mit Funktionskarten */
export function BlocksModuleView({ module: m }: { module: BlocksModule }) {
  return (
    <div className="text-module">
      <Blocks blocks={m.blocks} headingLevel={3} />
    </div>
  );
}

/** M6 – Text als Akkordeon (Titel = Originalunterüberschriften, anfangs geschlossen) */
export function AccordionModuleView({ module: m }: { module: AccordionModule }) {
  const [open, setOpen] = useState<boolean[]>(() => m.items.map(() => false));
  const allOpen = open.every(Boolean);
  return (
    <div className="accordion-module">
      <Line n={m.headingLine} as="h3" className="src-heading" />
      <div className="accordion-tools">
        <button type="button" className="button button-quiet" onClick={() => setOpen(m.items.map(() => !allOpen))}>
          <DerivedText d={ui(allOpen ? 'collapseAll' : 'expandAll')} />
        </button>
      </div>
      <div className="accordion">
        {m.items.map((item, i) => (
          <Disclosure
            key={item.titleLine}
            headingLevel={4}
            className="accordion-item"
            open={open[i]}
            onToggle={(v) => setOpen((prev) => prev.map((o, j) => (j === i ? v : o)))}
            label={<Line n={item.titleLine} as="span" />}
          >
            <div className="accordion-content">
              <Blocks blocks={item.blocks} headingLevel={5} />
            </div>
          </Disclosure>
        ))}
      </div>
    </div>
  );
}
