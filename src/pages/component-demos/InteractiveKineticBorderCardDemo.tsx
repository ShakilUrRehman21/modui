import { useThumbnailReplay } from './useThumbnailReplay';
import { useDemoVariant } from './useDemoVariant';
import React, { useState, useRef } from 'react';
import {
  InteractiveKineticBorderCard,
  type KineticBorderVariant,
  type InteractiveKineticBorderCardHandle,
} from '../../components/ui/kinetic-border-card';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveKineticBorderCardDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const [variant, setVariant] = useDemoVariant<KineticBorderVariant>(theme === 'dark' ? 'indigo-prism' : 'obsidian-silver');
  const [glowRadius, setGlowRadius] = useState<number>(180);
  const [tiltEnabled, setTiltEnabled] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const cardRef = useRef<InteractiveKineticBorderCardHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => cardRef.current?.pulseBorder());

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
          <InteractiveKineticBorderCard
            ref={cardRef}
            variant={variant}
            glowRadius={glowRadius}
            tiltEnabled={tiltEnabled}
            soundEnabled={!thumbnail && soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.75rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Move cursor along the card edges for luminous border trace &bull; Click to pulse
            </div>
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Border Variant</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as KineticBorderVariant)}
          >
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="indigo-prism">Indigo Prism</option>
            <option value="emerald-edge">Emerald Edge</option>
            <option value="amber-flare">Amber Flare</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Glow Radius ({glowRadius}px)</label>
          <div className="modui-control-buttons">
            {[120, 180, 240, 300].map((r) => (
              <button
                key={r}
                type="button"
                className={`modui-control-btn ${glowRadius === r ? 'modui-control-btn--active' : ''}`}
                onClick={() => setGlowRadius(r)}
              >
                {r}px
              </button>
            ))}
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => cardRef.current?.pulseBorder()}
            >
              Pulse Border
            </button>
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Physics &amp; Haptics</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={tiltEnabled}
                onChange={(e) => setTiltEnabled(e.target.checked)}
              />
              <span>3D Perspective Micro-Tilt</span>
            </label>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
              />
              <span>Web Audio Chime Haptics</span>
            </label>
          </div>
        </div>
      </div>}
    </>
  );
}
