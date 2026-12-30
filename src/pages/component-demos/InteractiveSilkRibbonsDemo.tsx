import React, { useEffect, useState } from 'react';
import {
  InteractiveSilkRibbons,
  type SilkRibbonsTheme,
} from '../../components/ui/silk-ribbons';

export type DemoProps = import('./index').ComponentDemoProps;

const PALETTES: Record<string, { label: string; dark: string[]; light: string[] }> = {
  botanical: {
    label: 'Botanical',
    dark: ['#34d399', '#6ee7b7', '#fbbf24', '#fb7185'],
    light: ['#196346', '#2f855a', '#d69e2e', '#b8422a'],
  },
  indigo: {
    label: 'Indigo',
    dark: ['#818cf8', '#a78bfa', '#38bdf8', '#e0e7ff'],
    light: ['#3730a3', '#5b21b6', '#0369a1', '#6366f1'],
  },
  ember: {
    label: 'Ember',
    dark: ['#fb7185', '#fb923c', '#fbbf24', '#fde68a'],
    light: ['#be123c', '#c2410c', '#b45309', '#d97706'],
  },
};

export default function InteractiveSilkRibbonsDemo({
  theme,
  thumbnail = false, frameClock,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [paletteKey, setPaletteKey] = useState<string>('botanical');
  const [variant, setVariant] = useState<SilkRibbonsTheme>(() =>
    isDark ? 'obsidian' : 'porcelain'
  );
  const [thickness, setThickness] = useState<number>(28);
  const [spread, setSpread] = useState<number>(11);
  const [stiffness, setStiffness] = useState<number>(0.55);
  const [bounce, setBounce] = useState<number>(0.5);
  const [wave, setWave] = useState<number>(0.45);
  const [specular, setSpecular] = useState<boolean>(true);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);

  useEffect(() => {
    setVariant(isDark ? 'obsidian' : 'porcelain');
  }, [isDark]);

  const activeColors =
    variant === 'porcelain'
      ? PALETTES[paletteKey].light
      : PALETTES[paletteKey].dark;

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveSilkRibbons
            frameClock={frameClock}
            compact={thumbnail}
            colors={activeColors}
            variant={variant}
            thickness={thickness}
            spread={spread}
            stiffness={stiffness}
            bounce={bounce}
            wave={wave}
            specular={specular}
            autoPlay={thumbnail || autoPlay}
          />
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Palette</label>
            <select
              className="modui-control-select"
              value={paletteKey}
              onChange={(e) => setPaletteKey(e.target.value)}
            >
              {Object.entries(PALETTES).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Stage Theme</label>
            <select
              className="modui-control-select"
              value={variant}
              onChange={(e) => setVariant(e.target.value as SilkRibbonsTheme)}
            >
              <option value="obsidian">Obsidian</option>
              <option value="porcelain">Porcelain</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Thickness ({thickness}px)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="12"
              max="52"
              step="2"
              value={thickness}
              onChange={(e) => setThickness(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Spread ({spread}px)</label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="28"
              step="1"
              value={spread}
              onChange={(e) => setSpread(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Stiffness ({stiffness.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={stiffness}
              onChange={(e) => setStiffness(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Bounce ({bounce.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.1"
              max="0.95"
              step="0.05"
              value={bounce}
              onChange={(e) => setBounce(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Wave ({wave.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={wave}
              onChange={(e) => setWave(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Toggles</label>
            <div className="modui-control-buttons">
              <button
                type="button"
                className={`modui-control-btn ${
                  specular ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setSpecular((v) => !v)}
              >
                Specular: {specular ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                className={`modui-control-btn ${
                  autoPlay ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setAutoPlay((v) => !v)}
              >
                Auto: {autoPlay ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
