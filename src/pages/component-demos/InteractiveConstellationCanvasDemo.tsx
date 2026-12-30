import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveConstellationCanvas,
  type ConstellationCanvasVariant,
  type InteractiveConstellationCanvasHandle,
} from '../../components/ui/constellation-canvas';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveConstellationCanvasDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<ConstellationCanvasVariant>(() =>
    isDark ? 'cobalt-mesh' : 'porcelain-ink'
  );
  const [nodeCount, setNodeCount] = useState<number>(34);
  const [linkDistance, setLinkDistance] = useState<number>(115);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const canvasRef = useRef<InteractiveConstellationCanvasHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => canvasRef.current?.spawnBurst());

  useEffect(() => {
    setVariant(isDark ? 'cobalt-mesh' : 'porcelain-ink');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveConstellationCanvas
            frameClock={frameClock}
            compact={thumbnail}
            ref={canvasRef}
            variant={variant}
            nodeCount={nodeCount}
            linkDistance={linkDistance}
            soundEnabled={!thumbnail && soundEnabled}
          />
        </div>

        <div className="modui-stage-caption">
          <div className="modui-stage-caption-hint" data-theme={theme}>
            Move pointer to weave filaments &bull; Click or press Enter/Space to spawn node bursts
          </div>
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Color Variant</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) =>
              setVariant(e.target.value as ConstellationCanvasVariant)
            }
          >
            <option value="cobalt-mesh">Cobalt Mesh</option>
            <option value="emerald-mesh">Emerald Mesh</option>
            <option value="obsidian-silver">Obsidian Silver</option>
            <option value="porcelain-ink">Porcelain Ink</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Nodes ({nodeCount})</label>
          <div className="modui-control-buttons">
            {[22, 34, 48].map((cnt) => (
              <button
                key={cnt}
                type="button"
                className={`modui-control-btn ${
                  nodeCount === cnt ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setNodeCount(cnt)}
              >
                {cnt}
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">
            Link Radius ({linkDistance}px)
          </label>
          <div className="modui-control-buttons">
            {[90, 115, 145].map((dist) => (
              <button
                key={dist}
                type="button"
                className={`modui-control-btn ${
                  linkDistance === dist ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setLinkDistance(dist)}
              >
                {dist}px
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Actions &amp; Audio</label>
          <div className="modui-control-buttons">
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => canvasRef.current?.spawnBurst()}
            >
              Spawn Burst
            </button>
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => canvasRef.current?.reset()}
            >
              Reset
            </button>
            <button
              type="button"
              className={`modui-control-btn ${
                soundEnabled ? 'modui-control-btn--active' : ''
              }`}
              onClick={() => setSoundEnabled((v) => !v)}
            >
              Sound: {soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </div>}
    </>
  );
}
