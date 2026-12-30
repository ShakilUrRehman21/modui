import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useRef, useState } from 'react';
import {
  InteractiveLiquidDrag,
  type InteractiveLiquidDragHandle,
} from '../../components/ui/liquid-drag';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveLiquidDragDemo({
  thumbnail = false, frameClock, replayKey = 0,
}: DemoProps) {
  const [distortion, setDistortion] = useState<number>(1.2);
  const [dispersion, setDispersion] = useState<number>(0.32);
  const [shine, setShine] = useState<number>(1.25);
  const [rotateImages, setRotateImages] = useState<boolean>(true);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const dragRef = useRef<InteractiveLiquidDragHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => dragRef.current?.next());

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: thumbnail ? '100%' : '720px',
            height: thumbnail ? '260px' : '400px',
            margin: '0 auto',
          }}
        >
          <InteractiveLiquidDrag
            frameClock={frameClock}
            compact={thumbnail}
            ref={dragRef}
            distortion={distortion}
            dispersion={dispersion}
            shine={shine}
            rotateImages={rotateImages}
            autoPlay={!thumbnail && autoPlay}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">
              Distortion ({distortion.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="2"
              step="0.05"
              value={distortion}
              onChange={(e) => setDistortion(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Dispersion ({dispersion.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="0.8"
              step="0.05"
              value={dispersion}
              onChange={(e) => setDispersion(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Glass Shine ({shine.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={shine}
              onChange={(e) => setShine(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Navigation &amp; Toggles</label>
            <div className="modui-control-row">
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => dragRef.current?.prev()}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => dragRef.current?.next()}
              >
                Next →
              </button>
              <button
                type="button"
                className="modui-control-btn"
                data-active={autoPlay}
                onClick={() => setAutoPlay((a) => !a)}
              >
                {autoPlay ? 'Auto: On' : 'Auto: Off'}
              </button>
              <button
                type="button"
                className="modui-control-btn"
                data-active={rotateImages}
                onClick={() => setRotateImages((r) => !r)}
              >
                {rotateImages ? 'Tilt: On' : 'Tilt: Off'}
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
