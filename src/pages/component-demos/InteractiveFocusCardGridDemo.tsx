import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveFocusCardGrid,
  type FocusCardGridVariant,
  type InteractiveFocusCardGridHandle,
  type FocusCardItem,
} from '../../components/ui/focus-card-grid';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveFocusCardGridDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<FocusCardGridVariant>(() =>
    isDark ? 'cobalt-focus' : 'porcelain-ink'
  );
  const [blurAmount, setBlurAmount] = useState<number>(2);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [selectedTitle, setSelectedTitle] = useState<string>('None');

  const gridRef = useRef<InteractiveFocusCardGridHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => gridRef.current?.selectCard(replayKey % 2 ? 'compute' : 'retrieval'));

  useEffect(() => {
    setVariant(isDark ? 'cobalt-focus' : 'porcelain-ink');
  }, [isDark]);

  const handleSelect = (item: FocusCardItem) => {
    setSelectedTitle(item.title);
  };

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '820px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <InteractiveFocusCardGrid
            ref={gridRef}
            variant={variant}
            blurAmount={blurAmount}
            soundEnabled={!thumbnail && soundEnabled}
            onSelect={handleSelect}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Hover or focus a card to isolate &bull; Selected: {selectedTitle}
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
            onChange={(e) =>
              setVariant(e.target.value as FocusCardGridVariant)
            }
          >
            <option value="cobalt-focus">Cobalt Focus</option>
            <option value="emerald-focus">Emerald Focus</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Sibling Blur ({blurAmount}px)
          </label>
          <div className="modui-control-buttons">
            {[1, 2, 4].map((px) => (
              <button
                key={px}
                type="button"
                className={`modui-control-btn ${
                  blurAmount === px ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setBlurAmount(px)}
              >
                {px}px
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
              onClick={() => {
                gridRef.current?.reset();
                setSelectedTitle('None');
              }}
            >
              Reset Selection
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
