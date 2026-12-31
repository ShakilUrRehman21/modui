import React, { useRef, useState } from 'react';
import {
  ConstellationPreloader,
  type ConstellationExitStyle,
  type ConstellationPreloaderHandle,
} from '../../components/ui/constellation-preloader';
import { useThumbnailReplay } from './useThumbnailReplay';

export type DemoProps = import('./index').ComponentDemoProps;

export default function ConstellationPreloaderDemo({
  theme,
  thumbnail = false,
  replayKey = 0,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [dots, setDots] = useState<number>(12);
  const [stepDuration, setStepDuration] = useState<number>(1.0);
  const [size, setSize] = useState<number>(220);
  const [lineOpacity, setLineOpacity] = useState<number>(0.8);
  const [exitStyle, setExitStyle] = useState<ConstellationExitStyle>('expand');
  const [exitDuration, setExitDuration] = useState<number>(0.9);
  const [done, setDone] = useState<boolean>(false);

  const preloaderRef = useRef<ConstellationPreloaderHandle>(null);

  useThumbnailReplay(
    thumbnail,
    replayKey,
    () => {
      setDone(false);
      preloaderRef.current?.replay();
    },
    true
  );

  const bgColor = isDark ? '#000000' : '#f4f5f8';
  const fgColor = isDark ? '#FFFFFF' : '#0f172a';

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div
          className="modui-bleed-surface"
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            textAlign: 'center',
            padding: '24px',
            background: isDark
              ? 'radial-gradient(60% 55% at 50% 20%, rgba(96, 132, 255, 0.22), transparent 70%), #0b0d14'
              : 'radial-gradient(60% 55% at 50% 20%, rgba(37, 99, 235, 0.14), transparent 70%), #e8ecf4',
          }}
        >
          <span
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '11px',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              opacity: 0.6,
            }}
          >
            {done ? 'Page Revealed' : 'Behind Preloader'}
          </span>
          <h3
            style={{
              margin: 0,
              fontSize: 'clamp(1.6rem, 3.6vw, 2.4rem)',
              fontWeight: 700,
              letterSpacing: '-0.035em',
              lineHeight: 1.08,
            }}
          >
            Constellation Complete.
          </h3>
          {!thumbnail && (
            <button
              type="button"
              className="modui-control-btn modui-control-btn--active"
              onClick={() => {
                setDone(false);
                preloaderRef.current?.replay();
              }}
            >
              Replay Sequence ↻
            </button>
          )}

          <ConstellationPreloader
            ref={preloaderRef}
            dots={dots}
            stepDuration={thumbnail ? 0.65 : stepDuration}
            size={thumbnail ? 180 : size}
            backgroundColor={bgColor}
            color={fgColor}
            lineOpacity={lineOpacity}
            exitStyle={exitStyle}
            exitDuration={thumbnail ? 0.65 : exitDuration}
            fullscreen={false}
            lockScroll={false}
            zIndex={2}
            onComplete={() => setDone(true)}
          />
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Exit Style</label>
            <select
              className="modui-control-select"
              value={exitStyle}
              onChange={(e) => {
                setExitStyle(e.target.value as ConstellationExitStyle);
                setDone(false);
                preloaderRef.current?.replay();
              }}
            >
              <option value="expand">Dot Expands (Mask)</option>
              <option value="collapse">Collapse into Dot</option>
              <option value="fade">Fade</option>
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Dots ({dots})</label>
            <input
              className="modui-control-range"
              type="range"
              min="8"
              max="16"
              step="1"
              value={dots}
              onChange={(e) => {
                setDots(parseInt(e.target.value, 10));
                setDone(false);
                preloaderRef.current?.replay();
              }}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Each Shape ({stepDuration.toFixed(1)}s)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.6"
              max="2.4"
              step="0.1"
              value={stepDuration}
              onChange={(e) => setStepDuration(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Size ({size}px)</label>
            <input
              className="modui-control-range"
              type="range"
              min="120"
              max="320"
              step="10"
              value={size}
              onChange={(e) => setSize(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Lines ({lineOpacity.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.2"
              max="1"
              step="0.05"
              value={lineOpacity}
              onChange={(e) => setLineOpacity(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Exit Time ({exitDuration.toFixed(2)}s)
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0.4"
              max="1.8"
              step="0.05"
              value={exitDuration}
              onChange={(e) => setExitDuration(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Playback</label>
            <div className="modui-control-buttons">
              <button
                type="button"
                className="modui-control-btn modui-control-btn--active"
                onClick={() => {
                  setDone(false);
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
