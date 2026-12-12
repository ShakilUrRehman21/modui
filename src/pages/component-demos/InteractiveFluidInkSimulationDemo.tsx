import React, { useRef, useState } from 'react';
import {
  InteractiveFluidInkSimulation,
  type FluidInkVariant,
  type FluidInkDensity,
  type InteractiveFluidInkSimulationHandle,
} from '../../components/ui/fluid-ink-simulation';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractiveFluidInkSimulationDemo({ theme }: DemoProps) {
  const [variant, setVariant] = useState<FluidInkVariant>('cobalt-mist');
  const [density, setDensity] = useState<FluidInkDensity>('airy-light');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const inkRef = useRef<InteractiveFluidInkSimulationHandle>(null);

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
          <InteractiveFluidInkSimulation
            ref={inkRef}
            variant={variant}
            density={density}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Glide pointer for swirling ink wisps &bull; Click or press Enter/Space to burst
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
            onChange={(e) => setVariant(e.target.value as FluidInkVariant)}
          >
            <option value="cobalt-mist">Cobalt Mist</option>
            <option value="emerald-aurora">Emerald Aurora</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Plume Density</label>
          <div className="modui-control-buttons">
            {(['airy-light', 'balanced', 'dense'] as FluidInkDensity[]).map(
              (d) => (
                <button
                  key={d}
                  type="button"
                  className={`modui-control-btn ${
                    density === d ? 'modui-control-btn--active' : ''
                  }`}
                  onClick={() => setDensity(d)}
                >
                  {d}
                </button>
              )
            )}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Actions &amp; Audio</label>
          <div className="modui-control-buttons">
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => inkRef.current?.triggerBurst()}
            >
              Center Burst
            </button>
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => inkRef.current?.reset()}
            >
              Clear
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
