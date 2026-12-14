import React, { useRef, useState } from 'react';
import {
  InteractivePixelTrailShowcase,
  type PixelTrailVariant,
  type PixelTrailShape,
  type InteractivePixelTrailShowcaseHandle,
} from '../../components/ui/pixel-trail-showcase';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractivePixelTrailShowcaseDemo({ theme }: DemoProps) {
  const [variant, setVariant] = useState<PixelTrailVariant>('cobalt-pixel');
  const [shape, setShape] = useState<PixelTrailShape>('rounded');
  const [pixelSize, setPixelSize] = useState<number>(24);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const trailRef = useRef<InteractivePixelTrailShowcaseHandle>(null);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '760px',
            margin: '0 auto',
            padding: '1.5rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <InteractivePixelTrailShowcase
            ref={trailRef}
            variant={variant}
            shape={shape}
            pixelSize={pixelSize}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Move pointer to paint pixel trail &bull; Click or press Enter/Space to burst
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
            onChange={(e) => setVariant(e.target.value as PixelTrailVariant)}
          >
            <option value="cobalt-pixel">Cobalt Pixel</option>
            <option value="emerald-matrix">Emerald Matrix</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Cell Shape</label>
          <div className="modui-control-buttons">
            {(['rounded', 'square', 'circle'] as PixelTrailShape[]).map((s) => (
              <button
                key={s}
                type="button"
                className={`modui-control-btn ${
                  shape === s ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setShape(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Cell Size ({pixelSize}px)
          </label>
          <div className="modui-control-buttons">
            {[18, 24, 34].map((sz) => (
              <button
                key={sz}
                type="button"
                className={`modui-control-btn ${
                  pixelSize === sz ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setPixelSize(sz)}
              >
                {sz}px
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Actions &amp; Audio</label>
          <div className="modui-control-buttons">
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => trailRef.current?.triggerBurst()}
            >
              Center Burst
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
