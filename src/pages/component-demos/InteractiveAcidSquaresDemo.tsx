import React, { useEffect, useState } from 'react';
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
  theme,
  thumbnail = false, frameClock,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [presetIdx, setPresetIdx] = useState<number>(() => (isDark ? 0 : 3));
  const [lighting, setLighting] = useState<AcidLightingRig>('split');
  const [shape, setShape] = useState<AcidTileShape>('square');
  const [hoverEffect, setHoverEffect] = useState<AcidHoverMode>('press');
  const [gloss, setGloss] = useState(0.6);
  const [tilt, setTilt] = useState(0.7);
  const [rotation, setRotation] = useState(35);
  const [waves, setWaves] = useState(1);

  useEffect(() => {
    setPresetIdx((curr) => {
      if (!isDark) return 3;
      return curr === 3 ? 0 : curr;
    });
  }, [isDark]);

  const preset = PRESETS[presetIdx];

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveAcidSquares
            frameClock={frameClock}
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
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Colorway</label>
            <select
              className="modui-control-select"
              value={presetIdx}
              onChange={(e) => setPresetIdx(parseInt(e.target.value, 10))}
            >
              {PRESETS.map((p, idx) => (
                <option key={p.label} value={idx}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Lighting Rig</label>
            <select
              className="modui-control-select"
              value={lighting}
              onChange={(e) => setLighting(e.target.value as AcidLightingRig)}
            >
              <option value="split">Split</option>
              <option value="backlit">Backlit</option>
              <option value="overhead">Overhead</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Ripple Shape</label>
            <select
              className="modui-control-select"
              value={shape}
              onChange={(e) => setShape(e.target.value as AcidTileShape)}
            >
              <option value="square">Square</option>
              <option value="round">Round</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Hover Effect</label>
            <select
              className="modui-control-select"
              value={hoverEffect}
              onChange={(e) => setHoverEffect(e.target.value as AcidHoverMode)}
            >
              <option value="press">Press</option>
              <option value="lift">Lift</option>
              <option value="none">None</option>
            </select>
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
