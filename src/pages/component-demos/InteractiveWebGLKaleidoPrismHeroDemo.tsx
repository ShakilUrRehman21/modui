import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLKaleidoPrismHero,
  type KaleidoPrismVariant,
  type InteractiveWebGLKaleidoPrismHeroHandle,
} from '../../components/ui/webgl-kaleido-prism-hero';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLKaleidoPrismHeroDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<KaleidoPrismVariant>(() =>
    isDark ? 'prism-cobalt' : 'porcelain-prism'
  );
  const [folds, setFolds] = useState<number>(6);
  const [speed, setSpeed] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const heroRef = useRef<InteractiveWebGLKaleidoPrismHeroHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => heroRef.current?.triggerSymmetryPulse(), true);

  useEffect(() => {
    setVariant(isDark ? 'prism-cobalt' : 'porcelain-prism');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLKaleidoPrismHero
            frameClock={frameClock}
            compact={thumbnail}
            ref={heroRef}
            variant={variant}
            folds={folds}
            speed={speed}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Prism Palette</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as KaleidoPrismVariant)}
          >
            <option value="prism-cobalt">Prism Cobalt</option>
            <option value="emerald-facet">Emerald Facet</option>
            <option value="ultraviolet-cut">Ultraviolet Cut</option>
            <option value="porcelain-prism">Porcelain Prism (Light)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Symmetry Folds ({folds}-Fold)
          </label>
          <div className="modui-control-buttons">
            {[4, 6, 8].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  folds === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setFolds(val)}
              >
                {val}-Fold
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Rotation Speed ({speed.toFixed(1)}x)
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
              onClick={() => heroRef.current?.triggerSymmetryPulse()}
            >
              Symmetry Pulse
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
