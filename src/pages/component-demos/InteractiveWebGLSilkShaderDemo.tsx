import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLSilkShader,
  type SilkShaderVariant,
  type InteractiveWebGLSilkShaderHandle,
} from '../../components/ui/webgl-silk-shader';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLSilkShaderDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<SilkShaderVariant>(() =>
    isDark ? 'cobalt-silk' : 'porcelain-silk'
  );
  const [scale, setScale] = useState<number>(1);
  const [speed, setSpeed] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const silkRef = useRef<InteractiveWebGLSilkShaderHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => silkRef.current?.triggerRipple(), true);

  useEffect(() => {
    setVariant(isDark ? 'cobalt-silk' : 'porcelain-silk');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLSilkShader
            frameClock={frameClock}
            compact={thumbnail}
            ref={silkRef}
            variant={variant}
            scale={scale}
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
            onChange={(e) => setVariant(e.target.value as SilkShaderVariant)}
          >
            <option value="cobalt-silk">Cobalt Silk</option>
            <option value="emerald-silk">Emerald Silk</option>
            <option value="obsidian-chrome">Obsidian Chrome</option>
            <option value="porcelain-silk">Porcelain Silk</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Fold Scale ({scale.toFixed(1)}x)
          </label>
          <div className="modui-control-buttons">
            {[0.7, 1, 1.5].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  scale === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setScale(val)}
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
              onClick={() => silkRef.current?.triggerRipple()}
            >
              Ripple Silk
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
