import React, { useState } from 'react';
import {
  InteractiveAcidSquares,
  type AcidHoverMode,
  type AcidLightingRig,
  type AcidTileShape,
} from '../../components/ui/acid-squares';

export type DemoProps = import('./index').ComponentDemoProps;

const PRESETS = [
  { label: 'Neon Pink / Blue', color: '#0b0b0c', accent: '#ff4fb8', secondary: '#3b6bff', light: false },
  { label: 'Acid Lime / Cyan', color: '#090d0b', accent: '#a3e635', secondary: '#06b6d4', light: false },
  { label: 'Amber / Violet', color: '#0d090f', accent: '#fb923c', secondary: '#8b5cf6', light: false },
  { label: 'Daylight', color: '#d4d8e0', accent: '#ff4fb8', secondary: '#3b6bff', light: true },
];

export default function InteractiveAcidSquaresDemo({
  thumbnail = false,
}: DemoProps) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [lighting, setLighting] = useState<AcidLightingRig>('split');
  const [shape, setShape] = useState<AcidTileShape>('square');
  const [hoverEffect, setHoverEffect] = useState<AcidHoverMode>('press');
  const [gloss, setGloss] = useState(0.6);
  const [tilt, setTilt] = useState(0.7);
  const [rotation, setRotation] = useState(35);
  const [waves, setWaves] = useState(1);

  const preset = PRESETS[presetIdx];

  return (
    <>
      <div
        className="modui-canvas-stage"
        style={{
          padding: 0,
          height: thumbnail ? '260px' : '500px',
          position: 'relative',
          background: preset.light ? '#eceff4' : '#050507',
        }}
      >
        <InteractiveAcidSquares
          compact={thumbnail}
          color={preset.color}
          accentColor={preset.accent}
          secondaryColor={preset.secondary}
          lightMode={preset.light}
          lighting={lighting}
          shape={shape}
          hoverEffect={hoverEffect}
          gloss={gloss}
          tilt={tilt}
          rotation={rotation}
          waves={waves}
        />
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Colorway</label>
            <div className="modui-control-row">
              {PRESETS.map((p, idx) => (
                <button
                  key={p.label}
                  type="button"
                  className={`modui-control-btn${presetIdx === idx ? ' active' : ''}`}
                  onClick={() => setPresetIdx(idx)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Lighting Rig</label>
            <div className="modui-control-row">
              {(['split', 'backlit', 'overhead'] as AcidLightingRig[]).map((rig) => (
                <button
                  key={rig}
                  type="button"
                  className={`modui-control-btn${lighting === rig ? ' active' : ''}`}
                  onClick={() => setLighting(rig)}
                >
                  {rig.charAt(0).toUpperCase() + rig.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Ripple Shape &amp; Hover</label>
            <div className="modui-control-row">
              {(['square', 'round'] as AcidTileShape[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`modui-control-btn${shape === s ? ' active' : ''}`}
                  onClick={() => setShape(s)}
                >
                  {s === 'square' ? 'Square' : 'Round'}
                </button>
              ))}
              {(['press', 'lift', 'none'] as AcidHoverMode[]).map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`modui-control-btn${hoverEffect === h ? ' active' : ''}`}
                  onClick={() => setHoverEffect(h)}
                >
                  Hover: {h.charAt(0).toUpperCase() + h.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Gloss ({gloss.toFixed(2)})</label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={gloss}
              onChange={(e) => setGloss(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Tilt ({tilt.toFixed(2)})</label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={tilt}
              onChange={(e) => setTilt(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Rotation ({rotation}°)</label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="90"
              step="1"
              value={rotation}
              onChange={(e) => setRotation(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Waves ({waves.toFixed(2)})</label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={waves}
              onChange={(e) => setWaves(parseFloat(e.target.value))}
            />
          </div>
        </div>
      )}
    </>
  );
}
