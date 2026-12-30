import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLIridescentBlob,
  type IridescentBlobVariant,
  type IridescentBlobSurface,
  type InteractiveWebGLIridescentBlobHandle,
} from '../../components/ui/webgl-iridescent-blob';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLIridescentBlobDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<IridescentBlobVariant>(() =>
    isDark ? 'cobalt-prism' : 'porcelain-prism'
  );
  const [surface, setSurface] = useState<IridescentBlobSurface>('iridescent');
  const [displacement, setDisplacement] = useState<number>(0.15);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const blobRef = useRef<InteractiveWebGLIridescentBlobHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => blobRef.current?.triggerPulse(), true);

  useEffect(() => {
    setVariant(isDark ? 'cobalt-prism' : 'porcelain-prism');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLIridescentBlob
            frameClock={frameClock}
            compact={thumbnail}
            ref={blobRef}
            variant={variant}
            surface={surface}
            displacement={displacement}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>

        <div className="modui-stage-caption">
          <div className="modui-stage-caption-hint" data-theme={theme}>
            Drag to orbit &bull; Move cursor to steer rim light &bull; Click or press Enter/Space to pulse
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Color Palette</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as IridescentBlobVariant)}
          >
            <option value="cobalt-prism">Cobalt Prism</option>
            <option value="emerald-aurora">Emerald Aurora</option>
            <option value="obsidian-chrome">Obsidian Chrome</option>
            <option value="solar-amber">Solar Amber</option>
            <option value="porcelain-prism">Porcelain Prism</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Surface Mode</label>
          <div className="modui-control-buttons">
            {(['iridescent', 'wireframe', 'hybrid'] as IridescentBlobSurface[]).map(
              (mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`modui-control-btn ${
                    surface === mode ? 'modui-control-btn--active' : ''
                  }`}
                  onClick={() => setSurface(mode)}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              )
            )}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Displacement ({displacement.toFixed(2)})
          </label>
          <div className="modui-control-buttons">
            {[0.08, 0.15, 0.24].map((amp) => (
              <button
                key={amp}
                type="button"
                className={`modui-control-btn ${
                  displacement === amp ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setDisplacement(amp)}
              >
                {amp.toFixed(2)}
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
              onClick={() => blobRef.current?.triggerPulse()}
            >
              Pulse Surge
            </button>
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => blobRef.current?.reset()}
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
