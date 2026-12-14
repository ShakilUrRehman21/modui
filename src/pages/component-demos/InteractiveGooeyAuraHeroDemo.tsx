import React, { useRef, useState } from 'react';
import {
  InteractiveGooeyAuraHero,
  type GooeyAuraVariant,
  type InteractiveGooeyAuraHeroHandle,
} from '../../components/ui/gooey-aura-hero';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractiveGooeyAuraHeroDemo({ theme }: DemoProps) {
  const [variant, setVariant] = useState<GooeyAuraVariant>('cobalt-aura');
  const [blobCount, setBlobCount] = useState<number>(4);
  const [stdDeviation, setStdDeviation] = useState<number>(16);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const auraRef = useRef<InteractiveGooeyAuraHeroHandle>(null);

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
          <InteractiveGooeyAuraHero
            ref={auraRef}
            variant={variant}
            blobCount={blobCount}
            stdDeviation={stdDeviation}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Glide cursor to merge metaballs &bull; Click or press Enter/Space to pulse
            </div>
          </div>
        </div>
      </div>

      <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Color Variant</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as GooeyAuraVariant)}
          >
            <option value="cobalt-aura">Cobalt Aura</option>
            <option value="emerald-aura">Emerald Aura</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Blobs ({blobCount})</label>
          <div className="modui-control-buttons">
            {[3, 4, 6].map((cnt) => (
              <button
                key={cnt}
                type="button"
                className={`modui-control-btn ${
                  blobCount === cnt ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setBlobCount(cnt)}
              >
                {cnt}
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Tension Blur ({stdDeviation}px)
          </label>
          <div className="modui-control-buttons">
            {[10, 16, 22].map((blur) => (
              <button
                key={blur}
                type="button"
                className={`modui-control-btn ${
                  stdDeviation === blur ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setStdDeviation(blur)}
              >
                {blur}px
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
              onClick={() => auraRef.current?.pulse()}
            >
              Trigger Pulse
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
    </>
  );
}
