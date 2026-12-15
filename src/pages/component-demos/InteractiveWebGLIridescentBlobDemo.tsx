import React, { useRef, useState } from 'react';
import {
  InteractiveWebGLIridescentBlob,
  type IridescentBlobVariant,
  type IridescentBlobSurface,
  type InteractiveWebGLIridescentBlobHandle,
} from '../../components/ui/webgl-iridescent-blob';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractiveWebGLIridescentBlobDemo({ theme }: DemoProps) {
  const [variant, setVariant] = useState<IridescentBlobVariant>('cobalt-prism');
  const [surface, setSurface] = useState<IridescentBlobSurface>('iridescent');
  const [displacement, setDisplacement] = useState<number>(0.15);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const blobRef = useRef<InteractiveWebGLIridescentBlobHandle>(null);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '760px',
            margin: '0 auto',
            padding: '1.5rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <InteractiveWebGLIridescentBlob
            ref={blobRef}
            variant={variant}
            surface={surface}
            displacement={displacement}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Drag to orbit &bull; Move cursor to steer rim light &bull; Click or press Enter/Space to pulse
            </div>
          </div>
        </div>
      </div>

      <div className="modui-controls-panel">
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
      </div>
    </>
  );
}
