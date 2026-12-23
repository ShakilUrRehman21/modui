import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ChevronsRight } from 'lucide-react';
import { COMPONENT_REGISTRY } from '../../registry/components';
import { HeroTerrain } from './HeroTerrain';
import './MotionStudy.css';

interface Props {
  onNavigate: (path: string) => void;
  theme?: 'light' | 'dark';
}

const reducedMotion = '(prefers-reduced-motion: reduce)';

export function MotionStudy({ onNavigate, theme }: Props) {
  const [playing, setPlaying] = useState(() => !window.matchMedia(reducedMotion).matches);

  useEffect(() => {
    // Child effects have initialized the terrain or its static fallback.
    const boot = document.getElementById('modui-boot');
    if (boot && !boot.hasAttribute('data-ready')) {
      boot.setAttribute('data-ready', '');
      window.setTimeout(() => boot.remove(), 360);
    }

    const preference = window.matchMedia(reducedMotion);
    const update = () => setPlaying(!preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  return (
    <section className="motion-hero" aria-labelledby="motion-title" data-playing={playing}>
      <HeroTerrain playing={playing} dark={theme === 'dark'} />
      <div className="frame motion-copy">
        <p className="motion-eyebrow">
          <span aria-hidden="true"><i/><i/><i/><i/><i/></span>
          Open-source React library
        </p>
        <h1 id="motion-title" aria-label="Bring UI to life.">
          <span>Bring UI</span>{' '}
          <span className="motion-phrase">
            <button
              className="motion-switch"
              role="switch"
              aria-label="Animate the hero"
              aria-checked={playing}
              title={playing ? 'Pause motion' : 'Play motion'}
              onClick={() => setPlaying(value => !value)}
            >
              <ChevronsRight aria-hidden="true" strokeWidth={2.4} />
              <span className="motion-knob" />
            </button>{' '}
            <em>to life.</em>
          </span>
        </h1>
        <p className="motion-summary">
          Explore {COMPONENT_REGISTRY.length} interactive React components. Tune the motion in a live preview, then copy the TypeScript and CSS.
        </p>
        <div className="motion-actions">
          <button onClick={() => onNavigate('/components')}>Browse components <ArrowRight size={18}/></button>
          <button onClick={() => onNavigate('/docs')}><BookOpen size={17}/> Read docs</button>
        </div>
      </div>
    </section>
  );
}
