import { useState } from 'react';
import { ui } from '../content';
import type { VideoModule } from '../content/schema';
import { Disclosure } from '../components/Disclosure';
import { Icon } from '../components/Icon';
import { Blocks, DerivedText } from '../components/Text';

/**
 * M2 – Video. Solange kein freigegebenes und validiertes Video eingebunden ist (Medienstatus
 * „placeholder“), zeigt das Modul einen klar erkennbaren Platzhalter und das vollständige Transkript.
 */
export function VideoModuleView({ module: m }: { module: VideoModule }) {
  const integrated = m.media.status === 'integrated' && !!m.media.src;
  const [transcriptOpen, setTranscriptOpen] = useState(!integrated);

  return (
    <div className="video-module">
      {integrated ? (
        <video className="video-player" controls preload="metadata" poster={m.media.poster ?? undefined} data-media-id={m.media.id}>
          <source src={m.media.src ?? undefined} type="video/mp4" />
          {m.media.captions && <track kind="subtitles" srcLang="de" label="Deutsch" src={m.media.captions} default />}
        </video>
      ) : (
        <div className="video-placeholder" data-media-id={m.media.id} data-media-status="placeholder">
          <DerivedText d={ui('placeholderBadge')} className="badge badge-placeholder" />
          <Icon name="video" className="video-placeholder-icon" />
          <DerivedText as="p" className="video-placeholder-text" d={m.placeholderText} />
        </div>
      )}
      {!integrated && (
        <p className="media-status">
          <DerivedText d={ui('videoStatusPlaceholder')} />
        </p>
      )}
      <Disclosure
        className="transcript"
        open={transcriptOpen}
        onToggle={setTranscriptOpen}
        label={<DerivedText d={ui(transcriptOpen ? 'transcriptHide' : 'transcriptShow')} />}
      >
        <div className="transcript-body">
          <DerivedText as="h3" className="transcript-heading" d={ui('transcriptHeading')} />
          <Blocks blocks={m.transcript} headingLevel={4} />
        </div>
      </Disclosure>
    </div>
  );
}
