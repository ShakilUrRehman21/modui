import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useState, useRef } from 'react';
import {
  InteractiveLiquidTextMorph,
  type LiquidTextMorphVariant,
  type InteractiveLiquidTextMorphHandle,
} from '../../components/ui/liquid-text-morph';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveLiquidTextMorphDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<LiquidTextMorphVariant>(() =>
    isDark ? 'obsidian-white' : 'porcelain-ink'
  );
  const [morphDuration, setMorphDuration] = useState<number>(520);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const morphRef = useRef<InteractiveLiquidTextMorphHandle>(null);

  useThumbnailReplay(thumbnail, replayKey, () => {
    morphRef.current?.reset();
    morphRef.current?.triggerMorph();
  });

  useEffect(() => {
    setVariant(isDark ? 'obsidian-white' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '680px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <InteractiveLiquidTextMorph
            ref={morphRef}
            variant={variant}
            morphDuration={morphDuration}
            soundEnabled={!thumbnail && soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.5rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Hover over the text to morph to the next word &bull; Click or press Enter/Space
            </div>
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Color Variant</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as LiquidTextMorphVariant)}
          >
            <option value="obsidian-white">Obsidian White</option>
            <option value="cobalt-glow">Cobalt Glow</option>
            <option value="emerald-mint">Emerald Mint</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Morph Duration ({morphDuration}ms)</label>
          <div className="modui-control-buttons">
            {[320, 520, 780].map((dur) => (
              <button
                key={dur}
                type="button"
                className={`modui-control-btn ${morphDuration === dur ? 'modui-control-btn--active' : ''}`}
                onClick={() => setMorphDuration(dur)}
              >
                {dur}ms
              </button>
            ))}
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => morphRef.current?.reset()}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Acoustics</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
              />
              <span>Web Audio Shimmer</span>
            </label>
          </div>
        </div>
      </div>}
    </>
  );
}
