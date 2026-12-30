import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLAuroraBackdrop,
  type AuroraBackdropVariant,
  type InteractiveWebGLAuroraBackdropHandle,
} from '../../components/ui/webgl-aurora-backdrop';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLAuroraBackdropDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<AuroraBackdropVariant>(() =>
    isDark ? 'cobalt-aurora' : 'porcelain-aurora'
  );
  const [intensity, setIntensity] = useState<number>(1);
  const [speed, setSpeed] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const auroraRef = useRef<InteractiveWebGLAuroraBackdropHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => auroraRef.current?.triggerSurge(), true);

  useEffect(() => {
    setVariant(isDark ? 'cobalt-aurora' : 'porcelain-aurora');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLAuroraBackdrop
            frameClock={frameClock}
            compact={thumbnail}
            ref={auroraRef}
            variant={variant}
            intensity={intensity}
            speed={speed}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Color Palette</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as AuroraBackdropVariant)}
          >
            <option value="cobalt-aurora">Cobalt Aurora</option>
            <option value="emerald-borealis">Emerald Borealis</option>
            <option value="solar-horizon">Solar Horizon</option>
            <option value="porcelain-aurora">Porcelain Aurora</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Intensity ({intensity.toFixed(1)}x)
          </label>
          <div className="modui-control-buttons">
            {[0.7, 1, 1.4].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  intensity === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setIntensity(val)}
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
            {[0.6, 1, 1.6].map((val) => (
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
              onClick={() => auroraRef.current?.triggerSurge()}
            >
              Aurora Surge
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
