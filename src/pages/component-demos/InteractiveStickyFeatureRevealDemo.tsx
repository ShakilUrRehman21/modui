import React, { useRef, useState } from 'react';
import {
  InteractiveStickyFeatureReveal,
  type StickyFeatureRevealVariant,
  type InteractiveStickyFeatureRevealHandle,
} from '../../components/ui/sticky-feature-reveal';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractiveStickyFeatureRevealDemo({ theme }: DemoProps) {
  const [variant, setVariant] =
    useState<StickyFeatureRevealVariant>('cobalt-rail');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeTitle, setActiveTitle] = useState<string>('Anycast Dispatch');

  const revealRef = useRef<InteractiveStickyFeatureRevealHandle>(null);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '780px',
            margin: '0 auto',
            padding: '1.5rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <InteractiveStickyFeatureReveal
            ref={revealRef}
            variant={variant}
            soundEnabled={soundEnabled}
            onStepChange={(item) => setActiveTitle(item.title)}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Hover, click, or use arrow keys &bull; Active: {activeTitle}
            </div>
          </div>
        </div>
      </div>

      <div className="modui-controls-panel">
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
      </div>
    </>
  );
}
