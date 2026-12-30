import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLShaderDitherHero,
  type ShaderDitherVariant,
  type InteractiveWebGLShaderDitherHeroHandle,
} from '../../components/ui/webgl-shader-dither-hero';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLShaderDitherHeroDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<ShaderDitherVariant>(() =>
    isDark ? 'cobalt-ink' : 'porcelain-ink'
  );
  const [pixelScale, setPixelScale] = useState<number>(3);
  const [speed, setSpeed] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const heroRef = useRef<InteractiveWebGLShaderDitherHeroHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => heroRef.current?.triggerRipple(), true);

  useEffect(() => {
    setVariant(isDark ? 'cobalt-ink' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLShaderDitherHero
            frameClock={frameClock}
            compact={thumbnail}
            ref={heroRef}
            variant={variant}
            pixelScale={pixelScale}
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
            onChange={(e) => setVariant(e.target.value as ShaderDitherVariant)}
          >
            <option value="cobalt-ink">Cobalt Ink</option>
            <option value="amber-paper">Amber Paper</option>
            <option value="emerald-signal">Emerald Signal</option>
            <option value="porcelain-ink">Porcelain Ink (Light)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Dither Matrix ({pixelScale}px)
          </label>
          <div className="modui-control-buttons">
            {[2, 3, 5].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  pixelScale === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setPixelScale(val)}
              >
                {val}px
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
              onClick={() => heroRef.current?.triggerRipple()}
            >
              Trigger Ripple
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
