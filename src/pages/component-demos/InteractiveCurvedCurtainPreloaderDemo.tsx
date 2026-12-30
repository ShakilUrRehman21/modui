import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveCurvedCurtainPreloader,
  type CurvedCurtainVariant,
  type InteractiveCurvedCurtainPreloaderHandle,
} from '../../components/ui/curved-curtain-preloader';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveCurvedCurtainPreloaderDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<CurvedCurtainVariant>(() =>
    isDark ? 'obsidian-curtain' : 'porcelain-curtain'
  );
  const [wordIntervalMs, setWordIntervalMs] = useState<number>(190);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const preloaderRef = useRef<InteractiveCurvedCurtainPreloaderHandle>(null);

  useThumbnailReplay(thumbnail, replayKey, () => preloaderRef.current?.replay(), true);

  useEffect(() => {
    setVariant(isDark ? 'obsidian-curtain' : 'porcelain-curtain');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveCurvedCurtainPreloader
            compact={thumbnail}
            ref={preloaderRef}
            variant={variant}
            wordIntervalMs={wordIntervalMs}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Theme Preset</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as CurvedCurtainVariant)}
          >
            <option value="obsidian-curtain">Obsidian Curtain</option>
            <option value="cobalt-curtain">Cobalt Curtain</option>
            <option value="emerald-curtain">Emerald Curtain</option>
            <option value="porcelain-curtain">Porcelain (Light)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Cadence ({wordIntervalMs}ms)
          </label>
          <div className="modui-control-buttons">
            {[120, 190, 280].map((val) => (
              <button
                key={val}
                type="button"
                className={`modui-control-btn ${
                  wordIntervalMs === val ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setWordIntervalMs(val)}
              >
                {val}ms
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
              onClick={() => preloaderRef.current?.replay()}
            >
              ↻ Replay Curtain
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
