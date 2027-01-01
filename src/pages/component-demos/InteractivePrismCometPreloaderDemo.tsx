import React, { useRef, useState } from 'react';
import {
  InteractivePrismCometPreloader,
  type PrismCometColorPalette,
  type PrismCometPreloaderHandle,
} from '../../components/ui/prism-comet-preloader';
import { useThumbnailReplay } from './useThumbnailReplay';

export type DemoProps = import('./index').ComponentDemoProps;

type PalettePresetKey = 'prism' | 'ember' | 'aurora' | 'porcelain';

const PALETTE_PRESETS: Record<
  PalettePresetKey,
  { label: string; word: string; caption: string; palette: PrismCometColorPalette }
> = {
  prism: {
    label: 'Prism (Default)',
    word: 'ModUI',
    caption: 'Interactive Motion Primitives',
    palette: {
      background: '#03030b',
      deep: '#2c55ff',
      mid: '#8a3dff',
      hot: '#ff3fc8',
      edge: '#86e6ff',
      accent: '#ffc35c',
    },
  },
  ember: {
    label: 'Ember Solstice',
    word: 'Solstice',
    caption: 'Festival of light · Night one',
    palette: {
      background: '#070302',
      deep: '#b3261e',
      mid: '#ff6a1a',
      hot: '#ffb02e',
      edge: '#fff1c2',
      accent: '#ffd36b',
    },
  },
  aurora: {
    label: 'Aurora Borealis',
    word: 'Nordic',
    caption: 'Latitude 69° North',
    palette: {
      background: '#02080a',
      deep: '#0b4f6c',
      mid: '#0ca4a5',
      hot: '#43f3b6',
      edge: '#b8ffea',
      accent: '#82c0ff',
    },
  },
  porcelain: {
    label: 'Midnight Slate',
    word: 'Atelier',
    caption: 'Crafted in WebGL',
    palette: {
      background: '#07090f',
      deep: '#334155',
      mid: '#64748b',
      hot: '#94a3b8',
      edge: '#e2e8f0',
      accent: '#cbd5e1',
    },
  },
};

export default function InteractivePrismCometPreloaderDemo({
  theme,
  thumbnail = false,
  replayKey = 0,
  frameClock,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [presetKey, setPresetKey] = useState<PalettePresetKey>('prism');
  const [loop, setLoop] = useState<boolean>(true);
  const [grid, setGrid] = useState<boolean>(true);
  const [hud, setHud] = useState<boolean>(true);
  const [grain, setGrain] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1.0);
  const [intensity, setIntensity] = useState<number>(1.05);
  const [entered, setEntered] = useState<boolean>(false);

  const preloaderRef = useRef<PrismCometPreloaderHandle>(null);

  useThumbnailReplay(
    thumbnail,
    replayKey,
    () => {
      setEntered(false);
      preloaderRef.current?.replay();
    },
    true
  );

  const activePreset = PALETTE_PRESETS[presetKey];
  const themedPalette: PrismCometColorPalette = isDark
    ? activePreset.palette
    : {
        ...activePreset.palette,
        background: '#f5f7fb',
      };

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div
          className="modui-bleed-surface"
          style={{ position: 'relative', overflow: 'hidden', background: themedPalette.background }}
        >
          <InteractivePrismCometPreloader
            ref={preloaderRef}
            word={activePreset.word}
            caption={activePreset.caption}
            palette={themedPalette}
            lightMode={!isDark}
            loop={thumbnail ? true : loop}
            durationMs={thumbnail ? 2400 : 6200}
            grid={grid}
            hud={thumbnail ? true : hud}
            grain={grain}
            speed={speed}
            intensity={intensity}
            height="100%"
            frameClock={frameClock}
            onComplete={() => setEntered(true)}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '14px',
                textAlign: 'center',
                padding: '24px',
                color: isDark ? '#f8fafc' : '#0f172a',
                background: isDark
                  ? 'radial-gradient(60% 55% at 50% 35%, rgba(138, 61, 255, 0.24), transparent 72%), #060711'
                  : 'radial-gradient(60% 55% at 50% 35%, rgba(138, 61, 255, 0.14), transparent 72%), #f4f6fb',
              }}
            >
              <span
                style={{
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontSize: '11px',
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  opacity: 0.65,
                }}
              >
                {entered ? 'Portal Entered' : 'Target Experience'}
              </span>
              <h3
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)',
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                }}
              >
                {activePreset.word} Ready.
              </h3>
              {!thumbnail && (
                <button
                  type="button"
                  className="modui-control-btn modui-control-btn--active"
                  onClick={() => {
                    setEntered(false);
                    preloaderRef.current?.replay();
                  }}
                >
                  Replay Sequence ↻
                </button>
              )}
            </div>
          </InteractivePrismCometPreloader>
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Palette</label>
            <select
              className="modui-control-select"
              value={presetKey}
              onChange={(e) => {
                setPresetKey(e.target.value as PalettePresetKey);
                setEntered(false);
                preloaderRef.current?.replay();
              }}
            >
              {(Object.keys(PALETTE_PRESETS) as PalettePresetKey[]).map((key) => (
                <option key={key} value={key}>
                  {PALETTE_PRESETS[key].label}
                </option>
              ))}
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Speed ({speed.toFixed(1)}×)</label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="2.5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Intensity ({intensity.toFixed(2)})</label>
            <input
              className="modui-control-range"
              type="range"
              min="0.5"
              max="1.8"
              step="0.05"
              value={intensity}
              onChange={(e) => setIntensity(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Overlays</label>
            <div className="modui-control-buttons">
              <button
                type="button"
                className={`modui-control-btn ${grid ? 'modui-control-btn--active' : ''}`}
                onClick={() => setGrid((v) => !v)}
              >
                Grid
              </button>
              <button
                type="button"
                className={`modui-control-btn ${hud ? 'modui-control-btn--active' : ''}`}
                onClick={() => setHud((v) => !v)}
              >
                HUD
              </button>
              <button
                type="button"
                className={`modui-control-btn ${grain ? 'modui-control-btn--active' : ''}`}
                onClick={() => setGrain((v) => !v)}
              >
                Grain
              </button>
            </div>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Playback</label>
            <div className="modui-control-buttons">
              <button
                type="button"
                className={`modui-control-btn ${loop ? 'modui-control-btn--active' : ''}`}
                onClick={() => setLoop((v) => !v)}
              >
                Loop
              </button>
              <button
                type="button"
                className="modui-control-btn modui-control-btn--active"
                onClick={() => {
                  setEntered(false);
                  preloaderRef.current?.replay();
                }}
              >
                Replay ↻
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
