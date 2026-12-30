import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveTrueFocusText,
  type TrueFocusTextVariant,
  type InteractiveTrueFocusTextHandle,
} from '../../components/ui/true-focus-text';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveTrueFocusTextDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<TrueFocusTextVariant>(() =>
    isDark ? 'cobalt-reticle' : 'porcelain-ink'
  );
  const [blurAmount, setBlurAmount] = useState<number>(3.5);
  const [manualMode, setManualMode] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeWord, setActiveWord] = useState<string>('Ship');

  const focusRef = useRef<InteractiveTrueFocusTextHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => focusRef.current?.next());

  useEffect(() => {
    setVariant(isDark ? 'cobalt-reticle' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '720px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <InteractiveTrueFocusText
            ref={focusRef}
            variant={variant}
            blurAmount={blurAmount}
            manualMode={thumbnail || manualMode}
            soundEnabled={!thumbnail && soundEnabled}
            onFocusChange={(word) => setActiveWord(word)}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.5rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Hover any word or use ← / → arrows &bull; Focused: {activeWord}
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
              setVariant(e.target.value as TrueFocusTextVariant)
            }
          >
            <option value="cobalt-reticle">Cobalt Reticle</option>
            <option value="emerald-lock">Emerald Lock</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Inactive Blur ({blurAmount}px)
          </label>
          <div className="modui-control-buttons">
            {[2, 3.5, 6].map((px) => (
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
          <label className="modui-control-label">Mode &amp; Audio</label>
          <div className="modui-control-buttons">
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => focusRef.current?.next()}
            >
              Next Word
            </button>
            <button
              type="button"
              className={`modui-control-btn ${
                manualMode ? 'modui-control-btn--active' : ''
              }`}
              onClick={() => setManualMode((v) => !v)}
            >
              Manual: {manualMode ? 'On' : 'Off'}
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
