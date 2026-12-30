import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveRippleTileGrid,
  type RippleTileGridVariant,
  type InteractiveRippleTileGridHandle,
} from '../../components/ui/ripple-tile-grid';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveRippleTileGridDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<RippleTileGridVariant>(() =>
    isDark ? 'cobalt-grid' : 'porcelain-ink'
  );
  const [waveSpeed, setWaveSpeed] = useState<number>(32);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const gridRef = useRef<InteractiveRippleTileGridHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => gridRef.current?.triggerWave());

  useEffect(() => {
    setVariant(isDark ? 'cobalt-grid' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveRippleTileGrid
            compact={thumbnail}
            preview={thumbnail}
            ref={gridRef}
            variant={variant}
            waveSpeed={waveSpeed}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>

        <div className="modui-stage-caption">
          <div className="modui-stage-caption-hint" data-theme={theme}>
            Glide cursor to paint trails &bull; Click any tile or press Enter/Space for a diamond wave
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Color Variant</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) =>
              setVariant(e.target.value as RippleTileGridVariant)
            }
          >
            <option value="cobalt-grid">Cobalt Grid</option>
            <option value="emerald-matrix">Emerald Matrix</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Wave Speed ({waveSpeed}ms)</label>
          <div className="modui-control-buttons">
            {[18, 32, 52].map((speed) => (
              <button
                key={speed}
                type="button"
                className={`modui-control-btn ${
                  waveSpeed === speed ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setWaveSpeed(speed)}
              >
                {speed}ms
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
              onClick={() => gridRef.current?.triggerWave()}
            >
              Center Wave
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
      </div>}
    </>
  );
}
