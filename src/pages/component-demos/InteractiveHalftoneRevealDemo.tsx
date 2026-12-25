import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveHalftoneReveal,
  type HalftoneMode,
  type HalftoneVariant,
  type InteractiveHalftoneRevealHandle,
} from '../../components/ui/halftone-reveal';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveHalftoneRevealDemo({
  theme,
  thumbnail = false,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<HalftoneVariant>(() =>
    isDark ? 'cobalt-halftone' : 'porcelain-halftone'
  );
  const [mode, setMode] = useState<HalftoneMode>('radial');
  const [dotSpacing, setDotSpacing] = useState<number>(18);
  const [speed, setSpeed] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const revealRef = useRef<InteractiveHalftoneRevealHandle>(null);

  useEffect(() => {
    setVariant(isDark ? 'cobalt-halftone' : 'porcelain-halftone');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveHalftoneReveal
            compact={thumbnail}
            ref={revealRef}
            variant={variant}
            mode={mode}
            dotSpacing={dotSpacing}
            speed={speed}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Color Palette</label>
            <select
              className="modui-control-select"
              value={variant}
              onChange={(e) => setVariant(e.target.value as HalftoneVariant)}
            >
              <option value="cobalt-halftone">Cobalt Halftone</option>
              <option value="emerald-halftone">Emerald Halftone</option>
              <option value="amber-halftone">Amber Halftone</option>
              <option value="porcelain-halftone">Porcelain Halftone</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Reveal Mode</label>
            <select
              className="modui-control-select"
              value={mode}
              onChange={(e) => {
                setMode(e.target.value as HalftoneMode);
                revealRef.current?.replay();
              }}
            >
              <option value="radial">Radial Wave</option>
              <option value="diagonal">Diagonal Sweep</option>
              <option value="top-down">Top-Down Curtain</option>
              <option value="pointer-lens">Pointer Lens</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Dot Spacing ({dotSpacing}px)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="12"
              max="32"
              step="2"
              value={dotSpacing}
              onChange={(e) => setDotSpacing(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Speed ({speed.toFixed(1)}x)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.4"
              max="2.2"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Actions &amp; Audio</label>
            <div className="modui-control-row">
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => revealRef.current?.replay()}
              >
                Replay Reveal
              </button>
              <button
                type="button"
                className="modui-control-btn"
                data-active={soundEnabled}
                onClick={() => setSoundEnabled((s) => !s)}
              >
                {soundEnabled ? 'Audio: On' : 'Audio: Off'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
