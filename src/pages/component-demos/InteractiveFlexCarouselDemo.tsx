import { useThumbnailReplay } from './useThumbnailReplay';
import React, { useRef, useState } from 'react';
import {
  InteractiveFlexCarousel,
  type FlexFit,
  type FlexIntro,
  type FlexPreset,
  type InteractiveFlexCarouselHandle,
} from '../../components/ui/flex-carousel';

export type DemoProps = import('./index').ComponentDemoProps;

const PRESET_LIST: FlexPreset[] = ['liquid', 'ribbon', 'vortex', 'arch'];
const INTRO_LIST: FlexIntro[] = ['rise', 'bloom', 'spin', 'deal', 'none'];
const FIT_LIST: FlexFit[] = ['natural', 'portrait', 'square', 'landscape'];

const PRESET_DEFAULTS: Record<
  FlexPreset,
  { bend: number; dispersion: number; tilt: number }
> = {
  liquid: { bend: 0.34, dispersion: 0.45, tilt: 62 },
  ribbon: { bend: 0.34, dispersion: 0.4, tilt: 0 },
  vortex: { bend: 0.46, dispersion: 0.5, tilt: 30 },
  arch: { bend: 0.3, dispersion: 0.4, tilt: 0 },
};

export default function InteractiveFlexCarouselDemo({
  thumbnail = false, frameClock, replayKey = 0,
}: DemoProps) {
  const [preset, setPreset] = useState<FlexPreset>('liquid');
  const [intro, setIntro] = useState<FlexIntro>('rise');
  const [fit, setFit] = useState<FlexFit>('natural');
  const [bend, setBend] = useState<number>(0.34);
  const [dispersion, setDispersion] = useState<number>(0.45);
  const [tilt, setTilt] = useState<number>(62);
  const [autoplay, setAutoplay] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const carouselRef = useRef<InteractiveFlexCarouselHandle>(null);
  useThumbnailReplay(thumbnail, replayKey, () => carouselRef.current?.next());

  const handlePresetChange = (next: FlexPreset) => {
    setPreset(next);
    const d = PRESET_DEFAULTS[next];
    setBend(d.bend);
    setDispersion(d.dispersion);
    setTilt(d.tilt);
  };

  return (
    <>
      <div className="modui-canvas-stage">
        <div
          style={{
            width: '100%',
            height: thumbnail ? '280px' : '520px',
            position: 'relative',
          }}
        >
          <InteractiveFlexCarousel
            frameClock={frameClock}
            ref={carouselRef}
            compact={thumbnail}
            variant="obsidian"
            preset={preset}
            intro={thumbnail ? 'none' : intro}
            fit={fit}
            bend={bend}
            dispersion={dispersion}
            tilt={tilt}
            autoplay={!thumbnail && autoplay}
            soundEnabled={!thumbnail && soundEnabled}
            captions={!thumbnail}
          />
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label">Optical Preset</label>
            <div className="modui-control-row">
              {PRESET_LIST.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`modui-control-btn${preset === p ? ' active' : ''}`}
                  onClick={() => handlePresetChange(p)}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Intro Choreography</label>
            <div className="modui-control-row">
              {INTRO_LIST.map((i) => (
                <button
                  key={i}
                  type="button"
                  className={`modui-control-btn${intro === i ? ' active' : ''}`}
                  onClick={() => {
                    setIntro(i);
                    requestAnimationFrame(() =>
                      carouselRef.current?.replayIntro()
                    );
                  }}
                >
                  {i.charAt(0).toUpperCase() + i.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Card Fit</label>
            <div className="modui-control-row">
              {FIT_LIST.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`modui-control-btn${fit === f ? ' active' : ''}`}
                  onClick={() => setFit(f)}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">
              Bend ({bend.toFixed(2)})
            </label>
            <input
              className="modui-control-range"
              type="range"
              min="0"
              max="0.8"
              step="0.02"
              value={bend}
              onChange={(e) => setBend(parseFloat(e.target.value))}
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
              max="1"
              step="0.05"
              value={dispersion}
              onChange={(e) => setDispersion(parseFloat(e.target.value))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Lens Tilt ({tilt}°)</label>
            <input
              className="modui-control-range"
              type="range"
              min="-90"
              max="90"
              step="1"
              value={tilt}
              onChange={(e) => setTilt(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Navigation &amp; Playback</label>
            <div className="modui-control-row">
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => carouselRef.current?.prev()}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => carouselRef.current?.next()}
              >
                Next →
              </button>
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => carouselRef.current?.replayIntro()}
              >
                Replay Intro
              </button>
              <button
                type="button"
                className={`modui-control-btn${autoplay ? ' active' : ''}`}
                onClick={() => setAutoplay((v) => !v)}
              >
                Autoplay: {autoplay ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                className={`modui-control-btn${soundEnabled ? ' active' : ''}`}
                onClick={() => setSoundEnabled((v) => !v)}
              >
                Sound: {soundEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
