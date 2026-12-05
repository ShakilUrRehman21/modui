import React, { useRef, useState } from 'react';
import {
  InteractiveMagneticVectorGrid,
  type MagneticVectorGridVariant,
  type InteractiveMagneticVectorGridHandle,
} from '../../components/ui/magnetic-vector-grid';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractiveMagneticVectorGridDemo({ theme }: DemoProps) {
  const [variant, setVariant] =
    useState<MagneticVectorGridVariant>('cobalt-field');
  const [cellSize, setCellSize] = useState<number>(30);
  const [magneticRadius, setMagneticRadius] = useState<number>(220);
  const [idleWave, setIdleWave] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const gridRef = useRef<InteractiveMagneticVectorGridHandle>(null);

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
          <InteractiveMagneticVectorGrid
            ref={gridRef}
            variant={variant}
            cellSize={cellSize}
            magneticRadius={magneticRadius}
            idleWave={idleWave}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Move pointer to orient vectors &bull; Click or press Enter/Space for radial pulse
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
              setVariant(e.target.value as MagneticVectorGridVariant)
            }
          >
            <option value="cobalt-field">Cobalt Field</option>
            <option value="emerald-pulse">Emerald Pulse</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Grid Density ({cellSize}px)</label>
          <div className="modui-control-buttons">
            {[22, 30, 40].map((size) => (
              <button
                key={size}
                type="button"
                className={`modui-control-btn ${
                  cellSize === size ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setCellSize(size)}
              >
                {size}px
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Magnetic Radius ({magneticRadius}px)
          </label>
          <div className="modui-control-buttons">
            {[140, 220, 320].map((rad) => (
              <button
                key={rad}
                type="button"
                className={`modui-control-btn ${
                  magneticRadius === rad ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setMagneticRadius(rad)}
              >
                {rad}px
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
              onClick={() => gridRef.current?.triggerPulse()}
            >
              Trigger Pulse
            </button>
            <button
              type="button"
              className={`modui-control-btn ${
                idleWave ? 'modui-control-btn--active' : ''
              }`}
              onClick={() => setIdleWave((v) => !v)}
            >
              Idle Wave: {idleWave ? 'On' : 'Off'}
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
