import { moduleLines, ui } from '../content';
import type { UnitModule } from '../content/schema';
import { DerivedText } from '../components/Text';
import { AccordionModuleView, BlocksModuleView } from './TextModuleViews';
import { FlipcardsModuleView } from './FlipcardsModuleView';
import { GraphicModuleView } from './GraphicModuleView';
import { ProfileModuleView } from './ProfileModuleView';
import { ReflectionModuleView } from './ReflectionModuleView';
import { VideoModuleView } from './VideoModuleView';

/** Genau eine Renderer-Komponente je Primärform. */
export function ModuleRenderer({ module: m }: { module: UnitModule }) {
  if (moduleLines(m).length === 0) {
    return <DerivedText as="p" className="empty-text" d={ui('emptyModule')} />;
  }
  switch (m.form) {
    case 'text':
      if (m.variant === 'profile') return <ProfileModuleView module={m} />;
      if (m.variant === 'accordion') return <AccordionModuleView module={m} />;
      return <BlocksModuleView module={m} />;
    case 'video':
      return <VideoModuleView module={m} />;
    case 'interactive-graphic':
      return <GraphicModuleView module={m} />;
    case 'flipcards':
      return <FlipcardsModuleView module={m} />;
    case 'reflection':
      return <ReflectionModuleView module={m} />;
  }
}
