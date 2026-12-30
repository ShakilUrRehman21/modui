import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveSplitMonogramPreloader,
  type InteractiveSplitMonogramPreloaderHandle,
  type SplitMonogramTheme,
} from '../../components/ui/split-monogram-preloader';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveSplitMonogramPreloaderDemo({
  theme,
  thumbnail = false, replayKey = 0,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<SplitMonogramTheme>(() =>
    isDark ? 'obsidian' : 'porcelain'
  );
  const [wordmark, setWordmark] = useState<string>('MODUI');
  const [duration, setDuration] = useState<number>(1550);
  const [showCounter, setShowCounter] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const preloaderRef = useRef<InteractiveSplitMonogramPreloaderHandle>(null);

  useThumbnailReplay(thumbnail, replayKey, () => preloaderRef.current?.replay(), true);

  useEffect(() => {
    setVariant(isDark ? 'obsidian' : 'porcelain');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveSplitMonogramPreloader
            ref={preloaderRef}
            compact={thumbnail}
            preview={false}
            variant={variant}
            wordmark={wordmark}
            duration={duration}
            showCounter={showCounter}
            soundEnabled={!thumbnail && soundEnabled}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)',
                fontWeight: 700,
                letterSpacing: '-0.035em',
                lineHeight: 1.05,
              }}
            >
              Welcome
            </h3>
          </InteractiveSplitMonogramPreloader>
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Wordmark</label>
            <input
              type="text"
              className="modui-control-select"
              value={wordmark}
              maxLength={14}
              onChange={(e) => setWordmark(e.target.value || 'MODUI')}
              aria-label="Wordmark text"
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Surface Theme</label>
            <select
              className="modui-control-select"
              value={variant}
              onChange={(e) =>
                setVariant(e.target.value as SplitMonogramTheme)
              }
            >
              <option value="obsidian">Obsidian</option>
              <option value="porcelain">Porcelain</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Duration ({(duration / 1000).toFixed(2)}s)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="600"
              max="3000"
              step="100"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Actions &amp; Toggles</label>
            <div className="modui-control-buttons">
              <button
                type="button"
                className="modui-control-btn modui-control-btn--active"
                onClick={() => preloaderRef.current?.replay()}
              >
                Replay ↻
              </button>
              <button
                type="button"
                className={`modui-control-btn ${
                  showCounter ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setShowCounter((v) => !v)}
              >
                Counter: {showCounter ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                className={`modui-control-btn ${
                  soundEnabled ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setSoundEnabled((v) => !v)}
              >
                Sound: {soundEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
