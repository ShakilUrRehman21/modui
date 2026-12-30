import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveHalftoneReveal,
  type HalftoneMode,
  type HalftoneShape,
  type InteractiveHalftoneRevealHandle,
} from '../../components/ui/halftone-reveal';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveHalftoneRevealDemo({
  theme,
  thumbnail = false, frameClock, replayKey = 0,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [mode, setMode] = useState<HalftoneMode>('mono');
  const [shape, setShape] = useState<HalftoneShape>('dot');
  const [cellSize, setCellSize] = useState<number>(4);
  const [angle, setAngle] = useState<number>(45);
  const [dotScale, setDotScale] = useState<number>(1);
  const [roughness, setRoughness] = useState<number>(0);
  const [misregistration, setMisregistration] = useState<number>(0);
  const [invert, setInvert] = useState<boolean>(false);
  const [wander, setWander] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [paperColor, setPaperColor] = useState<string>(() =>
    isDark ? '#121016' : '#ffffff'
  );
  const [inkColor, setInkColor] = useState<string>(() =>
    isDark ? '#f4f4f6' : '#120f17'
  );

  const revealRef = useRef<InteractiveHalftoneRevealHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => revealRef.current?.replay(), true);

  useEffect(() => {
    setPaperColor(isDark ? '#121016' : '#ffffff');
    setInkColor(isDark ? '#f4f4f6' : '#120f17');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveHalftoneReveal
            frameClock={frameClock}
            compact={thumbnail}
            ref={revealRef}
            mode={mode}
            shape={shape}
            cellSize={cellSize}
            angle={angle}
            dotScale={dotScale}
            roughness={roughness}
            misregistration={misregistration}
            invert={invert}
            wander={wander}
            paperColor={paperColor}
            inkColor={inkColor}
            accentColor="#ff4f2a"
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Print Mode</label>
            <select
              className="modui-control-select"
              value={mode}
              onChange={(e) => setMode(e.target.value as HalftoneMode)}
            >
              <option value="mono">Mono</option>
              <option value="duotone">Duotone</option>
              <option value="color">Color</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Mark Shape</label>
            <select
              className="modui-control-select"
              value={shape}
              onChange={(e) => setShape(e.target.value as HalftoneShape)}
            >
              <option value="dot">Dot</option>
              <option value="ellipse">Ellipse</option>
              <option value="square">Square</option>
              <option value="diamond">Diamond</option>
              <option value="line">Line</option>
              <option value="cross">Cross</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Cell Size ({cellSize}px)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="4"
              max="18"
              step="1"
              value={cellSize}
              onChange={(e) => setCellSize(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Screen Angle ({angle}°)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="90"
              step="5"
              value={angle}
              onChange={(e) => setAngle(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Dot Scale ({dotScale.toFixed(2)}x)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.5"
              max="1.6"
              step="0.05"
              value={dotScale}
              onChange={(e) => setDotScale(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Roughness ({roughness.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={roughness}
              onChange={(e) => setRoughness(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Misregistration ({misregistration.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={misregistration}
              onChange={(e) => setMisregistration(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Actions &amp; Toggles</label>
            <div className="modui-control-row">
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => revealRef.current?.replay()}
              >
                Replay Intro
              </button>
              <button
                type="button"
                className="modui-control-btn"
                data-active={invert}
                onClick={() => setInvert((v) => !v)}
              >
                {invert ? 'Invert: On' : 'Invert: Off'}
              </button>
              <button
                type="button"
                className="modui-control-btn"
                data-active={wander}
                onClick={() => setWander((v) => !v)}
              >
                {wander ? 'Wander: On' : 'Wander: Off'}
              </button>
              <button
                type="button"
                className="modui-control-btn"
                data-active={soundEnabled}
                onClick={() => setSoundEnabled((s) => !s)}
              >
                {soundEnabled ? 'Audio: On' : 'Audio: Off'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
