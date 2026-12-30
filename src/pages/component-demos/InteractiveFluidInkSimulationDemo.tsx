import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveFluidInkSimulation,
  type FluidInkVariant,
  type FluidInkDensity,
  type InteractiveFluidInkSimulationHandle,
} from '../../components/ui/fluid-ink-simulation';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveFluidInkSimulationDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<FluidInkVariant>(() =>
    isDark ? 'cobalt-mist' : 'porcelain-ink'
  );
  const [density, setDensity] = useState<FluidInkDensity>('airy-light');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const inkRef = useRef<InteractiveFluidInkSimulationHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => inkRef.current?.triggerBurst());

  useEffect(() => {
    setVariant(isDark ? 'cobalt-mist' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveFluidInkSimulation
            frameClock={frameClock}
            compact={thumbnail}
            showSample
            ref={inkRef}
            variant={variant}
            density={density}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>

        <div className="modui-stage-caption">
          <div className="modui-stage-caption-hint" data-theme={theme}>
            Glide pointer for swirling ink wisps &bull; Click or press Enter/Space to burst
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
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
      </div>}
    </>
  );
}
