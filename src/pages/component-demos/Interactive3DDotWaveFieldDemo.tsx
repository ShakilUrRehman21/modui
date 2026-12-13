import React, { useRef, useState } from 'react';
import {
  Interactive3DDotWaveField,
  type DotWaveFieldVariant,
  type DotWaveNodeShape,
  type Interactive3DDotWaveFieldHandle,
} from '../../components/ui/dot-wave-field';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function Interactive3DDotWaveFieldDemo({ theme }: DemoProps) {
  const [variant, setVariant] = useState<DotWaveFieldVariant>('cobalt-tide');
  const [shape, setShape] = useState<DotWaveNodeShape>('ring');
  const [speed, setSpeed] = useState<number>(0.022);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const waveRef = useRef<Interactive3DDotWaveFieldHandle>(null);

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
          <Interactive3DDotWaveField
            ref={waveRef}
            variant={variant}
            shape={shape}
            speed={speed}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Move pointer to swell wave &bull; Click or press Enter/Space for sonar ripple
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
            onChange={(e) => setVariant(e.target.value as DotWaveFieldVariant)}
          >
            <option value="cobalt-tide">Cobalt Tide</option>
            <option value="emerald-lagoon">Emerald Lagoon</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Node Shape</label>
          <div className="modui-control-buttons">
            {(['ring', 'dot', 'diamond', 'cross'] as DotWaveNodeShape[]).map(
              (s) => (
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
              )
            )}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Wave Cadence</label>
          <div className="modui-control-buttons">
            {[
              { label: 'Calm', val: 0.013 },
              { label: 'Gentle Drift', val: 0.022 },
              { label: 'Crisp', val: 0.035 },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                className={`modui-control-btn ${
                  speed === item.val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setSpeed(item.val)}
              >
                {item.label}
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
              onClick={() => waveRef.current?.triggerSonar()}
            >
              Sonar Pulse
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
