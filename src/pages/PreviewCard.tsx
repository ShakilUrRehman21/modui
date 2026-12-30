import React, { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ComponentRegistryItem } from '../registry/components';
import { trackPreviewOpen } from '../lib/analytics';
import { COMPONENT_DEMOS, DEMO_LOADERS } from './component-demos';
import { reducedMotion } from './component-demos/useThumbnailReplay';
import { createPreviewClock } from './previewClock';
import './ComponentDetailPage.css';
import './PreviewCard.css';

interface Props {
  priority?: boolean;
  comp: ComponentRegistryItem;
  theme?: 'light' | 'dark';
  onNavigate: (path: string) => void;
}

// Layout widths preserve the real demo's composition. Canvas scenes use the
// card's physical size instead, so their drawing buffers stay small and sharp.
const layoutWidths: Record<string, number> = {
  'animated-button': 860,
  'cylindrical-carousel': 860,
  'fluid-elastic-accordion': 920,
  'filmstrip-gallery': 960,
  'magnetic-project-list': 860,
  'focus-card-grid': 820,
  'story-timeline': 840,
  'page-turn-book': 820,
  'polaroid': 840,
  'radial-orbit-hub': 440,
  'rotary-jog-wheel': 420,
  'aperture-iris-lens': 440,
  'interactive-reaction-pill-bar': 480,
  'interactive-live-avatar-stack': 480,
  'interactive-popout-folder': 440,
  'interactive-pixel-transition-card': 420,
  'prismatic-border-beam-button': 360,
  'reactor-border-peel-button': 360,
  'kinetic-border-card': 440,
  'spatial-hexahedron-deck': 460,
  'true-focus-text': 540,
};

function Thumbnail({ slug, theme, hoverKey }: { slug: string; theme: Props['theme']; hoverKey: number }) {
  const Demo = COMPONENT_DEMOS[slug];
  const layout = useRef<HTMLDivElement>(null);
  const [frameClock] = useState(createPreviewClock);

  useEffect(() => {
    const preference = window.matchMedia?.(reducedMotion);
    const play = () => {
      frameClock.play(!!preference?.matches);
      const content = layout.current;
      if (content && hoverKey > 0 && !preference?.matches) {
        // Finished CSS animations without fill no longer appear in getAnimations().
        content.classList.add('catalog-restarting');
        void content.offsetWidth;
        content.classList.remove('catalog-restarting');
      }
    };
    play();
    preference?.addEventListener?.('change', play);
    return () => {
      preference?.removeEventListener?.('change', play);
      frameClock.pause();
    };
  }, [frameClock, hoverKey]);

  useLayoutEffect(() => {
    const content = layout.current;
    const frame = content?.parentElement;
    if (!content || !frame || content.querySelector('.modui-canvas-stage--bleed')) return;
    const fit = () => {
      const width = Math.max(content.offsetWidth, content.scrollWidth, 1);
      const height = Math.max(content.offsetHeight, 1);
      const scale = Math.min(1, (frame.clientWidth - 32) / width, (frame.clientHeight - 32) / height);
      content.style.transform = 'scale(' + Math.max(0, scale) + ')';
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    observer.observe(content);
    return () => observer.disconnect();
  }, [slug]);

  return (
    <div className="catalog-layout" ref={layout} style={{ width: layoutWidths[slug] ?? 680 }}>
      <Demo thumbnail theme={theme} replayKey={hoverKey} frameClock={frameClock} />
    </div>
  );
}

class CardBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <span>Open demo</span> : this.props.children; }
}

export function PreviewCard({ comp, theme, onNavigate, priority = false }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(typeof IntersectionObserver === 'undefined');
  const [hoverKey, setHoverKey] = useState(0);
  const replay = () => {
    if (!window.matchMedia?.(reducedMotion).matches) setHoverKey(key => key + 1);
  };

  useEffect(() => {
    const node = stage.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const warm = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const load = DEMO_LOADERS[comp.slug as keyof typeof DEMO_LOADERS];
      void load?.().catch(() => {});
      warm.disconnect();
    }, { rootMargin: '600px' });
    if (priority) void DEMO_LOADERS[comp.slug as keyof typeof DEMO_LOADERS]?.().catch(() => {});
    else warm.observe(node);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    return () => { observer.disconnect(); warm.disconnect(); };
  }, [comp.slug, priority]);

  return (
    <article className="sample" onPointerEnter={replay}
      onFocus={event => { if (event.target.matches(':focus-visible')) replay(); }}>
      <div ref={stage} className="catalog-stage" inert>
        {visible && (
          <CardBoundary key={comp.slug}>
            <Suspense fallback={<div className="sample-loading" />}>
              <Thumbnail slug={comp.slug} theme={theme} hoverKey={hoverKey} />
            </Suspense>
          </CardBoundary>
        )}
      </div>
      <footer>
        <div>
          <a className="sample-link" href={'/components/' + comp.slug} onClick={event => {
            if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
            event.preventDefault();
            trackPreviewOpen({ component: comp.slug, mode: 'card_preview' });
            onNavigate('/components/' + comp.slug);
          }}>{comp.name}</a>
          <small>{comp.category}</small>
        </div>
        <ArrowUpRight size={18} />
      </footer>
    </article>
  );
}
