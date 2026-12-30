import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useState, useRef } from 'react';
import {
  ReactorBorderPeelButton,
  type ReactorVariant,
  type ReactorSize,
  type ReactorBorderPeelButtonHandle,
} from '../../components/ui/reactor-border-peel-button';

export type DemoProps = import('./index').ComponentDemoProps;

export default function ReactorBorderPeelButtonDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark =
    theme
      ? theme === 'dark'
      : typeof document !== 'undefined' &&
        document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<ReactorVariant>('chromatic-split');
  const [size, setSize] = useState<ReactorSize>('lg');
  const [peelDistance, setPeelDistance] = useState<number>(6);
  const [magnetic, setMagnetic] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [clickCount, setClickCount] = useState<number>(0);

  const btnRef = useRef<ReactorBorderPeelButtonHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => btnRef.current?.triggerPeel());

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
          <ReactorBorderPeelButton
            ref={btnRef}
            variant={variant}
            size={size}
            peelDistance={peelDistance}
            magnetic={magnetic}
            soundEnabled={!thumbnail && soundEnabled}
            onClick={() => setClickCount((c) => c + 1)}
          >
            Explore Components
          </ReactorBorderPeelButton>

          <div className="modui-stage-caption" style={{ marginTop: '2.25rem' }}>
            <div className="modui-stage-caption-hint">
              Hover to trigger corner reactor peel &bull; Magnetic tilt &bull; Web Audio split haptics ({clickCount} clicks)
            </div>
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Reactor Variant</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as ReactorVariant)}
          >
            <option value="chromatic-split">Chromatic Split (Purple/Fuchsia)</option>
            <option value="neon-ice">Neon Ice (Cyan/Sky)</option>
            <option value="solar-fracture">Solar Fracture (Amber/Red)</option>
            <option value="phantom-edges">Phantom Edges (Slate/Minimal)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Button Scale</label>
          <select
            className="modui-control-select"
            value={size}
            onChange={(e) => setSize(e.target.value as ReactorSize)}
          >
            <option value="sm">Small (Compact)</option>
            <option value="md">Medium (Standard)</option>
            <option value="lg">Large (Hero Flagship)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Peel Distance ({peelDistance}px)</label>
          <div className="modui-control-buttons">
            {[4, 6, 10, 14].map((dist) => (
              <button
                key={dist}
                type="button"
                className={`modui-control-btn ${peelDistance === dist ? 'modui-control-btn--active' : ''}`}
                onClick={() => setPeelDistance(dist)}
              >
                {dist}px
              </button>
            ))}
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => btnRef.current?.triggerPeel()}
            >
              Trigger Peel ↗
            </button>
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Interactions &amp; Haptics</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={magnetic}
                onChange={(e) => setMagnetic(e.target.checked)}
              />
              <span>3D Magnetic Pointer Tilt</span>
            </label>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
              />
              <span>Web Audio Metallic Split Sounds</span>
            </label>
          </div>
        </div>
      </div>}
    </>
  );
}
