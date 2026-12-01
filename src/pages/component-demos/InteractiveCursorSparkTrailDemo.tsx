import React, { useState, useRef } from 'react';
import {
  InteractiveCursorSparkTrail,
  type CursorSparkTrailVariant,
  type InteractiveCursorSparkTrailHandle,
} from '../../components/ui/cursor-spark-trail';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractiveCursorSparkTrailDemo({ theme }: DemoProps) {
  const [variant, setVariant] = useState<CursorSparkTrailVariant>('monochrome');
  const [sparkCount, setSparkCount] = useState<number>(10);
  const [trailWidth, setTrailWidth] = useState<number>(3);
  const [enableTrail, setEnableTrail] = useState<boolean>(true);
  const [enableSpark, setEnableSpark] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const surfaceRef = useRef<InteractiveCursorSparkTrailHandle>(null);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '680px',
            margin: '0 auto',
            padding: '1.5rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <InteractiveCursorSparkTrail
            ref={surfaceRef}
            variant={variant}
            sparkCount={sparkCount}
            trailWidth={trailWidth}
            enableTrail={enableTrail}
            enableSpark={enableSpark}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.5rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Move cursor for velocity ribbon &bull; Click anywhere for shockwave &amp; spark burst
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
            onChange={(e) => setVariant(e.target.value as CursorSparkTrailVariant)}
          >
            <option value="monochrome">Monochrome (Clean White)</option>
            <option value="prism-cyan">Prism Cyan</option>
            <option value="solar-amber">Solar Amber</option>
            <option value="violet-pulse">Violet Pulse</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Spark Count ({sparkCount})</label>
          <div className="modui-control-buttons">
            {[6, 10, 16, 24].map((count) => (
              <button
                key={count}
                type="button"
                className={`modui-control-btn ${sparkCount === count ? 'modui-control-btn--active' : ''}`}
                onClick={() => setSparkCount(count)}
              >
                {count}
              </button>
            ))}
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => surfaceRef.current?.triggerBurst()}
            >
              Trigger Burst
            </button>
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Trail Width ({trailWidth}px)</label>
          <div className="modui-control-buttons">
            {[2, 3, 5, 7].map((w) => (
              <button
                key={w}
                type="button"
                className={`modui-control-btn ${trailWidth === w ? 'modui-control-btn--active' : ''}`}
                onClick={() => setTrailWidth(w)}
              >
                {w}px
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Effects &amp; Acoustics</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={enableTrail}
                onChange={(e) => setEnableTrail(e.target.checked)}
              />
              <span>Pointer Velocity Ribbon</span>
            </label>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={enableSpark}
                onChange={(e) => setEnableSpark(e.target.checked)}
              />
              <span>Click Spark &amp; Shockwave</span>
            </label>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
              />
              <span>Web Audio Pop Haptics</span>
            </label>
          </div>
        </div>
      </div>
    </>
  );
}
