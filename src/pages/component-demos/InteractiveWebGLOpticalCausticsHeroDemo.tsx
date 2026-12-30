import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLOpticalCausticsHero,
  type OpticalCausticsVariant,
  type InteractiveWebGLOpticalCausticsHeroHandle,
} from '../../components/ui/webgl-optical-caustics-hero';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLOpticalCausticsHeroDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<OpticalCausticsVariant>(() =>
    isDark ? 'ocean-caustics' : 'porcelain-caustics'
  );
  const [causticScale, setCausticScale] = useState<number>(3.2);
  const [speed, setSpeed] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const heroRef = useRef<InteractiveWebGLOpticalCausticsHeroHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => heroRef.current?.triggerCausticSurge(), true);

  useEffect(() => {
    setVariant(isDark ? 'ocean-caustics' : 'porcelain-caustics');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLOpticalCausticsHero
            frameClock={frameClock}
            compact={thumbnail}
            ref={heroRef}
            variant={variant}
            causticScale={causticScale}
            speed={speed}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Caustic Palette</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as OpticalCausticsVariant)}
          >
            <option value="ocean-caustics">Ocean Caustics</option>
            <option value="cobalt-pool">Cobalt Pool</option>
            <option value="emerald-lagoon">Emerald Lagoon</option>
            <option value="porcelain-caustics">Porcelain Caustics (Light)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Cell Scale ({causticScale.toFixed(1)}x)
          </label>
          <div className="modui-control-buttons">
            {[2.4, 3.2, 4.4].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  causticScale === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setCausticScale(val)}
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
              onClick={() => heroRef.current?.triggerCausticSurge()}
            >
              Caustic Surge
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
