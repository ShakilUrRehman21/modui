import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLLightfallHero,
  type LightfallVariant,
  type InteractiveWebGLLightfallHeroHandle,
} from '../../components/ui/webgl-lightfall-hero';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLLightfallHeroDemo({
  theme,
  thumbnail = false,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<LightfallVariant>(() =>
    isDark ? 'cobalt-lightfall' : 'porcelain-lightfall'
  );
  const [speed, setSpeed] = useState<number>(0.35);
  const [streakCount, setStreakCount] = useState<number>(10);
  const [glow, setGlow] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const heroRef = useRef<InteractiveWebGLLightfallHeroHandle>(null);

  useEffect(() => {
    setVariant(isDark ? 'cobalt-lightfall' : 'porcelain-lightfall');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLLightfallHero
            compact={thumbnail}
            ref={heroRef}
            variant={variant}
            speed={speed}
            streakCount={streakCount}
            glow={glow}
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
              onChange={(e) => setVariant(e.target.value as LightfallVariant)}
            >
              <option value="cobalt-lightfall">Cobalt Lightfall</option>
              <option value="emerald-lightfall">Emerald Lightfall</option>
              <option value="amber-lightfall">Amber Lightfall</option>
              <option value="porcelain-lightfall">Porcelain Lightfall</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Streak Count ({streakCount})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="2"
              max="16"
              step="1"
              value={streakCount}
              onChange={(e) => setStreakCount(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Speed ({speed.toFixed(2)}x)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.1"
              max="1.2"
              step="0.05"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Glow ({glow.toFixed(2)}x)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.4"
              max="1.6"
              step="0.05"
              value={glow}
              onChange={(e) => setGlow(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Actions &amp; Audio</label>
            <div className="modui-control-row">
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => heroRef.current?.triggerWarp()}
              >
                Trigger Warp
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
