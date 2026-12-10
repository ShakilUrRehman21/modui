import React, { useRef, useState } from 'react';
import {
  InteractiveConstellationCanvas,
  type ConstellationCanvasVariant,
  type InteractiveConstellationCanvasHandle,
} from '../../components/ui/constellation-canvas';

export interface DemoProps {
  theme?: 'light' | 'dark';
}

export default function InteractiveConstellationCanvasDemo({ theme }: DemoProps) {
  const [variant, setVariant] =
    useState<ConstellationCanvasVariant>('cobalt-mesh');
  const [nodeCount, setNodeCount] = useState<number>(34);
  const [linkDistance, setLinkDistance] = useState<number>(115);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const canvasRef = useRef<InteractiveConstellationCanvasHandle>(null);

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            maxWidth: '740px',
            margin: '0 auto',
            padding: '1.5rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <InteractiveConstellationCanvas
            ref={canvasRef}
            variant={variant}
            nodeCount={nodeCount}
            linkDistance={linkDistance}
            soundEnabled={soundEnabled}
          />

          <div className="modui-stage-caption" style={{ marginTop: '1.25rem' }}>
            <div className="modui-stage-caption-hint" data-theme={theme}>
              Move pointer to weave filaments &bull; Click or press Enter/Space to spawn node bursts
            </div>
          </div>
        </div>
      </div>

      <div className="modui-controls-panel">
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
      </div>
    </>
  );
}
