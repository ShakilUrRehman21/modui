import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useEffect, useRef, useState } from 'react';
import {
  InteractiveWebGLCrystalFacet,
  type CrystalFacetVariant,
  type CrystalCutType,
  type InteractiveWebGLCrystalFacetHandle,
} from '../../components/ui/webgl-crystal-facet';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveWebGLCrystalFacetDemo({ theme, thumbnail = false, frameClock, replayKey = 0 }: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [variant, setVariant] = useState<CrystalFacetVariant>(() =>
    isDark ? 'cobalt-sapphire' : 'porcelain-quartz'
  );
  const [cut, setCut] = useState<CrystalCutType>('platonic');
  const [showLabel, setShowLabel] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const crystalRef = useRef<InteractiveWebGLCrystalFacetHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => crystalRef.current?.nextCut(), true);

  useEffect(() => {
    setVariant(isDark ? 'cobalt-sapphire' : 'porcelain-quartz');
  }, [isDark]);

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div className="modui-bleed-surface">
          <InteractiveWebGLCrystalFacet
            frameClock={frameClock}
            compact={thumbnail}
            ref={crystalRef}
            variant={variant}
            cut={cut}
            showLabel={showLabel}
            soundEnabled={!thumbnail && soundEnabled}
            onCutChange={setCut}
          />
        </div>
      </div>

      {!thumbnail && <div className="modui-controls-panel">
        <div className="modui-control-group">
          <label className="modui-control-label">Color Palette</label>
          <select
            className="modui-control-select"
            value={variant}
            onChange={(e) => setVariant(e.target.value as CrystalFacetVariant)}
          >
            <option value="cobalt-sapphire">Cobalt Sapphire</option>
            <option value="emerald-jade">Emerald Jade</option>
            <option value="obsidian-chrome">Obsidian Chrome</option>
            <option value="porcelain-quartz">Porcelain Quartz</option>
          </select>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Crystal Cut</label>
          <div className="modui-control-buttons">
            {(
              [
                ['platonic', 'Platonic'],
                ['brilliant', 'Brilliant'],
                ['octahedron', 'Octahedron'],
                ['obelisk', 'Obelisk'],
              ] as [CrystalCutType, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`modui-control-btn ${
                  cut === id ? 'modui-control-btn--active' : ''
                }`}
                onClick={() => setCut(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="modui-control-group">
          <label className="modui-control-label">Actions &amp; Display</label>
          <div className="modui-control-buttons">
            <button
              type="button"
              className="modui-control-btn"
              onClick={() => crystalRef.current?.nextCut()}
            >
              Morph Next Cut
            </button>
            <button
              type="button"
              className={`modui-control-btn ${
                showLabel ? 'modui-control-btn--active' : ''
              }`}
              onClick={() => setShowLabel((v) => !v)}
            >
              Label {showLabel ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              className={`modui-control-btn ${
                soundEnabled ? 'modui-control-btn--active' : ''
              }`}
              onClick={() => setSoundEnabled((s) => !s)}
            >
              Sound {soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      </div>}
    </>
  );
}
