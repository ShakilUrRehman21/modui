import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveStickyFeatureReveal,
  type StickyFeatureRevealVariant,
  type InteractiveStickyFeatureRevealHandle,
} from '../../components/ui/sticky-feature-reveal';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveStickyFeatureRevealDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<StickyFeatureRevealVariant>(() =>
    isDark ? 'cobalt-rail' : 'porcelain-ink'
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeTitle, setActiveTitle] = useState<string>('Anycast Dispatch');

  const revealRef = useRef<InteractiveStickyFeatureRevealHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => revealRef.current?.next());

  useEffect(() => {
    setVariant(isDark ? 'cobalt-rail' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface modui-bleed-surface--composite">
          <InteractiveStickyFeatureReveal
            compact={thumbnail}
            ref={revealRef}
            variant={variant}
            soundEnabled={!thumbnail && soundEnabled}
            onStepChange={(item) => setActiveTitle(item.title)}
          />
        </div>

        <div className="modui-stage-caption">
          <div className="modui-stage-caption-hint" data-theme={theme}>
            Hover, click, or use arrow keys &bull; Active: {activeTitle}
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
              setVariant(e.target.value as StickyFeatureRevealVariant)
            }
          >
            <option value="cobalt-rail">Cobalt Rail</option>
            <option value="emerald-rail">Emerald Rail</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Actions &amp; Audio</label>
          <div className="modui-control-buttons">
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => revealRef.current?.next()}
            >
              Next Feature
            </button>
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => revealRef.current?.reset()}
            >
              Reset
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
