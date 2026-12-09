import React, { useRef, useState } from 'react';
import {
  Interactive3DUnfoldShowcase,
  type UnfoldShowcaseVariant,
  type Interactive3DUnfoldShowcaseHandle,
} from '../../components/ui/unfold-showcase-3d';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function Interactive3DUnfoldShowcaseDemo({ theme }: DemoProps) {
  const [variant, setVariant] =
    useState<UnfoldShowcaseVariant>('cobalt-console');
  const [maxPitch, setMaxPitch] = useState<number>(24);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [pitchDeg, setPitchDeg] = useState<number>(24);

  const showcaseRef = useRef<Interactive3DUnfoldShowcaseHandle>(null);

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
          <Interactive3DUnfoldShowcase
            ref={showcaseRef}
            variant={variant}
            maxPitch={maxPitch}
            soundEnabled={soundEnabled}
            onProgressChange={(p) => setPitchDeg(Math.round(maxPitch * (1 - p)))}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Move vertically, scroll, or click to toggle &bull; Pitch: {pitchDeg}°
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
              setVariant(e.target.value as UnfoldShowcaseVariant)
            }
          >
            <option value="cobalt-console">Cobalt Console</option>
            <option value="emerald-matrix">Emerald Matrix</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Max Pitch ({maxPitch}°)</label>
          <div className="modui-control-buttons">
            {[16, 24, 34].map((deg) => (
              <button
                key={deg}
                type="button"
                className={`modui-control-btn ${
                  maxPitch === deg ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setMaxPitch(deg)}
              >
                {deg}°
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
              onClick={() => showcaseRef.current?.unfold()}
            >
              Unfold Flat
            </button>
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => showcaseRef.current?.fold()}
            >
              Fold 3D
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
