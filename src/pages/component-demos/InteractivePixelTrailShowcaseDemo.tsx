import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractivePixelTrailShowcase,
  type PixelTrailVariant,
  type PixelTrailShape,
  type InteractivePixelTrailShowcaseHandle,
} from '../../components/ui/pixel-trail-showcase';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractivePixelTrailShowcaseDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<PixelTrailVariant>(() =>
    isDark ? 'cobalt-pixel' : 'porcelain-ink'
  );
  const [shape, setShape] = useState<PixelTrailShape>('rounded');
  const [pixelSize, setPixelSize] = useState<number>(24);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const trailRef = useRef<InteractivePixelTrailShowcaseHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => trailRef.current?.triggerBurst());

  useEffect(() => {
    setVariant(isDark ? 'cobalt-pixel' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractivePixelTrailShowcase
            frameClock={frameClock}
            compact={thumbnail}
            ref={trailRef}
            variant={variant}
            shape={shape}
            pixelSize={pixelSize}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>

        <div className="modui-stage-caption">
          <div className="modui-stage-caption-hint" data-theme={theme}>
            Move pointer to paint pixel trail &bull; Click or press Enter/Space to burst
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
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
      </div>}
    </>
  );
}
