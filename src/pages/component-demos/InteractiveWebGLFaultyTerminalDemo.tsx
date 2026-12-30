import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLFaultyTerminal,
  type FaultyTerminalVariant,
  type InteractiveWebGLFaultyTerminalHandle,
} from '../../components/ui/webgl-faulty-terminal';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLFaultyTerminalDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<FaultyTerminalVariant>(() =>
    isDark ? 'phosphor-emerald' : 'porcelain-crt'
  );
  const [speed, setSpeed] = useState<number>(0.45);
  const [scanlineIntensity, setScanlineIntensity] = useState<number>(0.85);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const termRef = useRef<InteractiveWebGLFaultyTerminalHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => termRef.current?.triggerGlitch(), true);

  useEffect(() => {
    setVariant(isDark ? 'phosphor-emerald' : 'porcelain-crt');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLFaultyTerminal
            frameClock={frameClock}
            compact={thumbnail}
            ref={termRef}
            variant={variant}
            speed={speed}
            scanlineIntensity={scanlineIntensity}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Phosphor Theme</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as FaultyTerminalVariant)}
          >
            <option value="phosphor-emerald">Phosphor Emerald</option>
            <option value="cobalt-crt">Cobalt CRT</option>
            <option value="amber-terminal">Amber Terminal</option>
            <option value="porcelain-crt">Porcelain CRT (Light)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Drift Speed ({speed.toFixed(2)}x)
          </label>
          <div className="modui-control-buttons">
            {[0.25, 0.45, 0.85].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  speed === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setSpeed(val)}
              >
                {val.toFixed(2)}x
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Scanlines ({Math.round(scanlineIntensity * 100)}%)
          </label>
          <div className="modui-control-buttons">
            {[0.3, 0.85, 1].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  scanlineIntensity === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setScanlineIntensity(val)}
              >
                {Math.round(val * 100)}%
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
              onClick={() => termRef.current?.triggerGlitch()}
            >
              Trigger Glitch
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
