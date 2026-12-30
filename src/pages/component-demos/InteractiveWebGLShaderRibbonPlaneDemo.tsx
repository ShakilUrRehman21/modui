import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLShaderRibbonPlane,
  type ShaderRibbonVariant,
  type ShaderRibbonPattern,
  type InteractiveWebGLShaderRibbonPlaneHandle,
} from '../../components/ui/webgl-shader-ribbon-plane';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLShaderRibbonPlaneDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<ShaderRibbonVariant>(() =>
    isDark ? 'cobalt-silk' : 'porcelain-silk'
  );
  const [pattern, setPattern] = useState<ShaderRibbonPattern>('silk');
  const [amplitude, setAmplitude] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const ribbonRef = useRef<InteractiveWebGLShaderRibbonPlaneHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => ribbonRef.current?.triggerRipple(), true);

  useEffect(() => {
    setVariant(isDark ? 'cobalt-silk' : 'porcelain-silk');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLShaderRibbonPlane
            frameClock={frameClock}
            compact={thumbnail}
            ref={ribbonRef}
            variant={variant}
            pattern={pattern}
            amplitude={amplitude}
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
            onChange={(e) => setVariant(e.target.value as ShaderRibbonVariant)}
          >
            <option value="cobalt-silk">Cobalt Silk</option>
            <option value="emerald-weave">Emerald Weave</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-silk">Porcelain Silk</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Wave Topology</label>
          <div className="modui-control-buttons">
            {(['silk', 'ripple', 'ridged'] as ShaderRibbonPattern[]).map((p) => (
              <button
                key={p}
                type="button"
                className={`modui-control-btn ${
                  pattern === p ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setPattern(p)}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Wave Amplitude ({amplitude.toFixed(1)}x)
          </label>
          <div className="modui-control-buttons">
            {[0.6, 1, 1.5].map((amp) => (
              <button
                key={amp}
                type="button"
                className={`modui-control-btn ${
                  amplitude === amp ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setAmplitude(amp)}
              >
                {amp.toFixed(1)}x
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
              onClick={() => ribbonRef.current?.triggerRipple()}
            >
              Ripple Pulse
            </button>
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => ribbonRef.current?.reset()}
            >
              Reset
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
