import { useThumbnailReplay } from './useThumbnailReplay';
import { useDemoVariant } from './useDemoVariant';
import React, { useState, useRef } from 'react';
import {
  InteractivePixelTransitionCard,
  type PixelTransitionVariant,
  type PixelTransitionSize,
  type PixelShape,
  type PixelPattern,
  type InteractivePixelTransitionCardHandle,
} from '../../components/ui/pixel-transition-card';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractivePixelTransitionCardDemo({ theme, thumbnail = false, replayKey = 0 }: DemoProps) {
  const isDark =
    theme
      ? theme === 'dark'
      : typeof document !== 'undefined' &&
        document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useDemoVariant<PixelTransitionVariant>(isDark ? 'obsidian-matrix' : 'porcelain-ink');
  const [size, setSize] = useState<PixelTransitionSize>('md');
  const [pattern, setPattern] = useState<PixelPattern>('random');
  const [pixelShape, setPixelShape] = useState<PixelShape>('rounded');
  const [gridSize, setGridSize] = useState<number>(8);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);

  const cardRef = useRef<InteractivePixelTransitionCardHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => cardRef.current?.toggle());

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
          <InteractivePixelTransitionCard
            ref={cardRef}
            variant={variant}
            size={size}
            pattern={pattern}
            pixelShape={pixelShape}
            gridSize={gridSize}
            soundEnabled={!thumbnail && soundEnabled}
            onTransitionChange={setIsRevealed}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.75rem' }}>
            <div className="modui-stage-caption-hint">
              Hover or click card to dissolve via {gridSize}&times;{gridSize} {pattern} pixel mosaic ({isRevealed ? 'Revealed' : 'Front'})
            </div>
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Visual Variant</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as PixelTransitionVariant)}
          >
            <option value="obsidian-matrix">Obsidian Matrix (Cyan)</option>
            <option value="porcelain-ink">Porcelain Ink (Light)</option>
            <option value="cyber-prism">Cyber Prism (Violet)</option>
            <option value="amber-studio">Amber Studio (Gold)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Card Scale</label>
          <select
            className="modui-control-select"
            value={size}
            onChange={(e) => setSize(e.target.value as PixelTransitionSize)}
          >
            <option value="sm">Small (290px)</option>
            <option value="md">Medium (380px)</option>
            <option value="lg">Large (460px)</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Dissolve Pattern</label>
          <div className="modui-control-buttons">
            {(['random', 'diagonal', 'ripple'] as PixelPattern[]).map((p) => (
              <button
                key={p}
                type="button"
                className={`modui-control-btn ${pattern === p ? 'modui-control-btn--active' : ''}`}
                onClick={() => setPattern(p)}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Pixel Shape &amp; Grid</label>
          <div className="modui-control-buttons">
            {(['square', 'rounded', 'circle'] as PixelShape[]).map((s) => (
              <button
                key={s}
                type="button"
                className={`modui-control-btn ${pixelShape === s ? 'modui-control-btn--active' : ''}`}
                onClick={() => setPixelShape(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
            {[6, 8, 10].map((g) => (
              <button
                key={g}
                type="button"
                className={`modui-control-btn ${gridSize === g ? 'modui-control-btn--active' : ''}`}
                onClick={() => setGridSize(g)}
              >
                {g}x{g}
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Actions &amp; Acoustics</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
            <label className="modui-control-toggle">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
              />
              <span>Web Audio Pixel Shimmer</span>
            </label>
            <div className="modui-control-buttons">
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => cardRef.current?.toggle()}
              >
                Toggle Reveal
              </button>
            </div>
          </div>
        </div>
      </div>}
    </>
  );
}
