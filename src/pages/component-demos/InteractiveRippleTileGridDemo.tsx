import React, { useRef, useState } from 'react';
import {
  InteractiveRippleTileGrid,
  type RippleTileGridVariant,
  type InteractiveRippleTileGridHandle,
} from '../../components/ui/ripple-tile-grid';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractiveRippleTileGridDemo({ theme }: DemoProps) {
  const [variant, setVariant] = useState<RippleTileGridVariant>('cobalt-grid');
  const [waveSpeed, setWaveSpeed] = useState<number>(32);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const gridRef = useRef<InteractiveRippleTileGridHandle>(null);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '720px',
            margin: '0 auto',
            padding: '1.5rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <InteractiveRippleTileGrid
            ref={gridRef}
            variant={variant}
            waveSpeed={waveSpeed}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Glide cursor to paint trails &bull; Click any tile or press Enter/Space for a diamond wave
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
              setVariant(e.target.value as RippleTileGridVariant)
            }
          >
            <option value="cobalt-grid">Cobalt Grid</option>
            <option value="emerald-matrix">Emerald Matrix</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Wave Speed ({waveSpeed}ms)</label>
          <div className="modui-control-buttons">
            {[18, 32, 52].map((speed) => (
              <button
                key={speed}
                type="button"
                className={`modui-control-btn ${
                  waveSpeed === speed ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setWaveSpeed(speed)}
              >
                {speed}ms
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
              onClick={() => gridRef.current?.triggerWave()}
            >
              Center Wave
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
