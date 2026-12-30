import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveFloatingTestimonialStack,
  type FloatingTestimonialVariant,
  type InteractiveFloatingTestimonialStackHandle,
} from '../../components/ui/floating-testimonial-stack';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveFloatingTestimonialStackDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<FloatingTestimonialVariant>(() =>
    isDark ? 'cobalt-deck' : 'porcelain-ink'
  );
  const [autoplay, setAutoplay] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeAuthor, setActiveAuthor] = useState<string>('Sarah Chen');

  const stackRef = useRef<InteractiveFloatingTestimonialStackHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => stackRef.current?.next());

  useEffect(() => {
    setVariant(isDark ? 'cobalt-deck' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '800px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <InteractiveFloatingTestimonialStack
            ref={stackRef}
            variant={variant}
            autoplay={autoplay}
            soundEnabled={!thumbnail && soundEnabled}
            onActiveChange={(item) => setActiveAuthor(item.name)}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.5rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Click portrait deck or use arrows &bull; Viewing: {activeAuthor}
            </div>
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Color Variant</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) =>
              setVariant(e.target.value as FloatingTestimonialVariant)
            }
          >
            <option value="cobalt-deck">Cobalt Deck</option>
            <option value="emerald-deck">Emerald Deck</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Playback &amp; Audio</label>
          <div className="modui-control-buttons">
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => stackRef.current?.prev()}
            >
              Prev
            </button>
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => stackRef.current?.next()}
            >
              Next
            </button>
            <button
              type="button"
              className={`modui-control-btn ${
                autoplay ? 'modui-control-btn--active' : ''
              }`}
              onClick={() => setAutoplay((v) => !v)}
            >
              Autoplay: {autoplay ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              className={`modui-control-btn ${
                soundEnabled ? 'modui-control-btn--active' : ''
              }`}
              onClick={() => setSoundEnabled((v) => !v)}
            >
              Sound: {soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </div>}
    </>
  );
}
