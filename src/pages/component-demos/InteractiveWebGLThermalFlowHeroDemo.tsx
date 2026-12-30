import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLThermalFlowHero,
  type ThermalFlowVariant,
  type InteractiveWebGLThermalFlowHeroHandle,
} from '../../components/ui/webgl-thermal-flow-hero';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLThermalFlowHeroDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<ThermalFlowVariant>(() =>
    isDark ? 'infrared-studio' : 'porcelain-thermal'
  );
  const [speed, setSpeed] = useState<number>(1);
  const [heatIntensity, setHeatIntensity] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const heroRef = useRef<InteractiveWebGLThermalFlowHeroHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => heroRef.current?.triggerThermalWave(), true);

  useEffect(() => {
    setVariant(isDark ? 'infrared-studio' : 'porcelain-thermal');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLThermalFlowHero
            frameClock={frameClock}
            compact={thumbnail}
            ref={heroRef}
            variant={variant}
            speed={speed}
            heatIntensity={heatIntensity}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Thermal Palette</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as ThermalFlowVariant)}
          >
            <option value="infrared-studio">Infrared Studio</option>
            <option value="cobalt-heat">Cobalt Heat</option>
            <option value="solar-ember">Solar Ember</option>
            <option value="porcelain-thermal">Porcelain Thermal (Light)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Heat Radius ({heatIntensity.toFixed(1)}x)
          </label>
          <div className="modui-control-buttons">
            {[0.6, 1, 1.4].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  heatIntensity === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setHeatIntensity(val)}
              >
                {val.toFixed(1)}x
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Flow Speed ({speed.toFixed(1)}x)
          </label>
          <div className="modui-control-buttons">
            {[0.5, 1, 1.5].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  speed === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setSpeed(val)}
              >
                {val.toFixed(1)}x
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
              onClick={() => heroRef.current?.triggerThermalWave()}
            >
              Thermal Wave
            </button>
            <button
              type="button"
              className={`modui-control-btn ${
                soundEnabled ? 'modui-control-btn--active' : ''
              }`}
              onClick={() => setSoundEnabled((s) => !s)}
            >
              Sound {soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </div>}
    </>
  );
}
