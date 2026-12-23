import React, { useState, useMemo, useRef, useEffect, useLayoutEffect } from 'react';
import { COMPONENT_REGISTRY, COMPONENT_CATEGORIES } from '../registry/components';
import { AnimatedButton } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { KineticText } from '../components/ui/motion/KineticText';
import { NumberTicker } from '../components/ui/counter';
import { CylindricalCarousel } from '../components/ui/carousel';
import { FloatingDock } from '../components/ui/dock';
import { RadialOrbitHub } from '../components/ui/radial-hub';
import { FluidElasticAccordion } from '../components/ui/accordion';
import { BeforeAfterSlider } from '../components/ui/slider';
import { RotaryJogWheel } from '../components/ui/rotary';
import { CyberStreamMatrix } from '../components/ui/matrix';
import { ApertureIrisLens } from '../components/ui/aperture';
import { ChromaticPrismCard } from '../components/ui/prism';
import { FilmstripGallery } from '../components/ui/filmstrip';
import { CardStack } from '../components/ui/card-stack';
import { TimelineRoadmap } from '../components/ui/timeline';
import { NeuralGraph } from '../components/ui/neural-graph';
import { ReelTapeDeck } from '../components/ui/tape-deck';
import { StoryTimeline } from '../components/ui/story-timeline';
import { Polaroid } from '../components/ui/polaroid';
import { MagneticProjectList } from '../components/ui/magnetic-project-list';
import { InfiniteCanvasGallery } from '../components/ui/infinite-canvas-gallery';
import { SpatialGallery } from '../components/ui/spatial-gallery';
import { PageTurnBook } from '../components/ui/page-turn';
import { PointCloudMorpher } from '../components/ui/point-cloud';
import { PerspectiveTextRibbon } from '../components/ui/perspective-text';
import { QuantumOrbitBeacon } from '../components/ui/quantum-orbit-beacon';
import { CipherGlyphMatrix } from '../components/ui/cipher-glyph';
import { MagneticRollSplitText } from '../components/ui/magnetic-roll-split';
import { TactileStepWizard } from '../components/ui/tactile-step-wizard';
import { MagneticSpotlightReveal } from '../components/ui/magnetic-spotlight';
import { TerminalCodeDiff } from '../components/ui/terminal-diff';
import { FlipClockCountdown } from '../components/ui/flip-clock';
import { InteractiveSignaturePad } from '../components/ui/signature-pad';
import { SpatialHexahedronDeck } from '../components/ui/spatial-hexahedron-deck';
import { InteractiveLiveAvatarStack } from '../components/ui/live-avatar-stack';
import { TactileColorPalettePicker } from '../components/ui/color-palette-picker';
import { InteractiveSentimentRatingPill } from '../components/ui/sentiment-rating-pill';
import { InteractiveReactionPillBar } from '../components/ui/reaction-pill-bar';
import { InteractiveSourceCitations } from '../components/ui/source-citations';
import { PrismaticBorderBeamButton } from '../components/ui/prismatic-border-beam-button';
import { InteractivePopoutFolder } from '../components/ui/popout-folder';
import { InteractivePixelTransitionCard } from '../components/ui/pixel-transition-card';
import { ReactorBorderPeelButton } from '../components/ui/reactor-border-peel-button';
import { InteractiveCursorSparkTrail } from '../components/ui/cursor-spark-trail';
import { InteractiveKineticBorderCard } from '../components/ui/kinetic-border-card';
import { InteractiveLiquidTextMorph } from '../components/ui/liquid-text-morph';
import { InteractiveMagneticVectorGrid } from '../components/ui/magnetic-vector-grid';
import { InteractiveRippleTileGrid } from '../components/ui/ripple-tile-grid';
import { InteractiveFocusCardGrid } from '../components/ui/focus-card-grid';
import { InteractiveTrueFocusText } from '../components/ui/true-focus-text';
import { Interactive3DUnfoldShowcase } from '../components/ui/unfold-showcase-3d';
import { InteractiveStickyFeatureReveal } from '../components/ui/sticky-feature-reveal';
import { InteractiveConstellationCanvas } from '../components/ui/constellation-canvas';
import { InteractiveFloatingTestimonialStack } from '../components/ui/floating-testimonial-stack';
import { InteractiveFluidInkSimulation } from '../components/ui/fluid-ink-simulation';
import { InteractiveWebGLShaderRibbonPlane } from '../components/ui/webgl-shader-ribbon-plane';
import { InteractivePixelTrailShowcase } from '../components/ui/pixel-trail-showcase';
import { InteractiveWebGLIridescentBlob } from '../components/ui/webgl-iridescent-blob';
import { InteractiveWebGLCrystalFacet } from '../components/ui/webgl-crystal-facet';
import { InteractiveWebGLAuroraBackdrop } from '../components/ui/webgl-aurora-backdrop';
import { InteractiveWebGLSilkShader } from '../components/ui/webgl-silk-shader';
import { InteractiveWebGLShaderDitherHero } from '../components/ui/webgl-shader-dither-hero';
import { InteractiveCurvedCurtainPreloader } from '../components/ui/curved-curtain-preloader';
import { InteractiveWebGLFaultyTerminal } from '../components/ui/webgl-faulty-terminal';
import { InteractiveWebGLThermalFlowHero } from '../components/ui/webgl-thermal-flow-hero';
import { InteractiveWebGLOpticalCausticsHero } from '../components/ui/webgl-optical-caustics-hero';
import { InteractiveWebGLKaleidoPrismHero } from '../components/ui/webgl-kaleido-prism-hero';
import { trackPreviewOpen } from '../lib/analytics';
import './ExplorerPage.css';

interface ExplorerPageProps {
  initialCategory?: string;
  onNavigate: (path: string) => void;
  theme?: 'light' | 'dark';
}

const previewObserverCallbacks = new WeakMap<Element, () => void>();
let sharedPreviewObserver: IntersectionObserver | null = null;

function getSharedPreviewObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedPreviewObserver) {
    sharedPreviewObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = previewObserverCallbacks.get(entry.target);
            if (cb) cb();
            sharedPreviewObserver?.unobserve(entry.target);
            previewObserverCallbacks.delete(entry.target);
          }
        }
      },
      { rootMargin: '240px 0px', threshold: 0 }
    );
  }
  return sharedPreviewObserver;
}

function LazyPreviewStage({ children }: { children: React.ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || hasEntered) return;
    const observer = getSharedPreviewObserver();
    if (!observer) {
      setHasEntered(true);
      return;
    }
    previewObserverCallbacks.set(el, () => setHasEntered(true));
    observer.observe(el);
    return () => {
      observer.unobserve(el);
      previewObserverCallbacks.delete(el);
    };
  }, [hasEntered]);

  return (
    <div ref={stageRef} className="modui-card-preview-stage">
      {hasEntered ? children : null}
    </div>
  );
}

const EXPLORER_BATCH_SIZE = 12;

export const ExplorerPage: React.FC<ExplorerPageProps> = ({
  initialCategory,
  onNavigate,
  theme,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [visibleCount, setVisibleCount] = useState<number>(EXPLORER_BATCH_SIZE);

  const searchRef = useRef<HTMLInputElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const [pillIndicator, setPillIndicator] = useState({ x: 0, y: 0, w: 0, h: 0, ready: false });

  // Sliding highlight behind the active category
  useLayoutEffect(() => {
    const measure = () => {
      const wrap = pillsRef.current;
      const active = wrap?.querySelector<HTMLElement>('.modui-category-pill--active');
      if (!wrap || !active) return;
      setPillIndicator({
        x: active.offsetLeft,
        y: active.offsetTop,
        w: active.offsetWidth,
        h: active.offsetHeight,
        ready: true,
      });
    };
    measure();
    if (document.fonts?.ready) document.fonts.ready.then(measure).catch(() => {});
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [selectedCategory]);

  // Press "/" anywhere to jump to search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape' && target === searchRef.current) {
        setSearchQuery('');
        searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isDark = theme ? theme === 'dark' : (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark');

  const cardTiltRafRef = useRef<number>(0);
  const glareCacheRef = useRef(new WeakMap<HTMLElement, HTMLElement | null>());

  useEffect(() => {
    return () => {
      if (cardTiltRafRef.current) cancelAnimationFrame(cardTiltRafRef.current);
    };
  }, []);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (cardTiltRafRef.current) cancelAnimationFrame(cardTiltRafRef.current);
    cardTiltRafRef.current = requestAnimationFrame(() => {
      cardTiltRafRef.current = 0;
      const rect = card.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotX = ((y - cy) / cy) * -2.5;
      const rotY = ((x - cx) / cx) * 2.5;
      card.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
      let glare = glareCacheRef.current.get(card);
      if (glare === undefined) {
        glare = card.querySelector('.modui-card-glare') as HTMLElement | null;
        glareCacheRef.current.set(card, glare);
      }
      if (glare) {
        glare.style.opacity = '1';
        glare.style.setProperty('--gx', `${(x / rect.width) * 100}%`);
        glare.style.setProperty('--gy', `${(y / rect.height) * 100}%`);
      }
    });
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (cardTiltRafRef.current) {
      cancelAnimationFrame(cardTiltRafRef.current);
      cardTiltRafRef.current = 0;
    }
    const card = e.currentTarget;
    card.style.transform = '';
    const glare = glareCacheRef.current.get(card);
    if (glare) {
      glare.style.opacity = '0';
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const comp of COMPONENT_REGISTRY) {
      counts[comp.category] = (counts[comp.category] || 0) + 1;
    }
    return counts;
  }, []);

  useEffect(() => {
    setVisibleCount(EXPLORER_BATCH_SIZE);
  }, [searchQuery, selectedCategory]);

  const filteredComponents = useMemo(() => {
    return COMPONENT_REGISTRY.filter((comp) => {
      if (selectedCategory !== 'All' && comp.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = comp.name.toLowerCase().includes(q);
        const matchesDesc = comp.description.toLowerCase().includes(q);
        const matchesCat = comp.category.toLowerCase().includes(q);
        const matchesTag = comp.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesName && !matchesDesc && !matchesCat && !matchesTag) {
          return false;
        }
      }
      return true;
    });
  }, [searchQuery, selectedCategory]);

  const visibleComponents = useMemo(
    () => filteredComponents.slice(0, visibleCount),
    [filteredComponents, visibleCount]
  );
  const remainingCount = Math.max(0, filteredComponents.length - visibleComponents.length);

  return (
    <div className="modui-explorer-wrap">
      <div className="modui-container">
        {/* Header */}
        <div className="modui-explorer-header">
          <h1 className="modui-explorer-title">
            Components <span className="modui-explorer-count">{COMPONENT_REGISTRY.length}</span>
          </h1>
          <p className="modui-explorer-subtitle">
            Every preview below is the real component, running live. Open one to try its variants
            and copy the .tsx, .css and a usage example.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="modui-explorer-toolbar">
          <div className="modui-explorer-search">
            <svg className="modui-explorer-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7.5" />
              <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              aria-label="Search components"
              className="modui-search-input-field"
              placeholder="Search by name, tag or category"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="modui-clear-search-btn"
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
            {!searchQuery && <kbd className="modui-explorer-kbd" aria-hidden="true">/</kbd>}
          </div>

          <div className="modui-explorer-pills" ref={pillsRef} role="group" aria-label="Filter by category">
            <span
              className="modui-pill-indicator"
              aria-hidden="true"
              style={{
                transform: `translate(${pillIndicator.x}px, ${pillIndicator.y}px)`,
                width: pillIndicator.w,
                height: pillIndicator.h,
                opacity: pillIndicator.ready ? 1 : 0,
              }}
            />
            <button
              className={`modui-category-pill ${selectedCategory === 'All' ? 'modui-category-pill--active' : ''}`}
              aria-pressed={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
            >
              All <span className="modui-pill-count">{COMPONENT_REGISTRY.length}</span>
            </button>
            {COMPONENT_CATEGORIES.map((cat) => {
              const count = categoryCounts[cat] || 0;
              if (count === 0) return null;
              return (
                <button
                  key={cat}
                  className={`modui-category-pill ${selectedCategory === cat ? 'modui-category-pill--active' : ''}`}
                  aria-pressed={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat} <span className="modui-pill-count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Component Cards Grid (No Boring Table) */}
        {filteredComponents.length > 0 ? (
          <>
            <div className="modui-featured-grid modui-stagger" key={selectedCategory}>
              {visibleComponents.map((comp) => (
              <div
                key={comp.id}
                className="modui-featured-card modui-spotlight"
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                onClick={() => {
                  trackPreviewOpen({ component: comp.slug, mode: 'card_preview' });
                  onNavigate(`/components/${comp.slug}`);
                }}
              >
                <div className="modui-card-glare" aria-hidden="true" />

                {/* 1. Hero Live Component Preview Canvas (viewport-virtualized) */}
                <LazyPreviewStage>
                  {comp.slug === 'animated-button' && (
                    <div className="modui-card-preview-viewport">
                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                        <AnimatedButton variant="shimmer" size="sm">
                          Shimmer
                        </AnimatedButton>
                        <AnimatedButton variant="glow" size="sm">
                          Glow
                        </AnimatedButton>
                        <AnimatedButton variant="slide" size="sm">
                          Slide
                        </AnimatedButton>
                      </div>
                    </div>
                  )}

                  {comp.slug === 'badge' && (
                    <div className="modui-card-preview-viewport">
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, auto)', gap: '0.65rem', justifyContent: 'center', alignItems: 'center' }}>
                        <Badge variant="accent" dot pulse>
                          Live Pulse
                        </Badge>
                        <Badge variant="success" dot>
                          Operational
                        </Badge>
                        <Badge variant="cyan">
                          v2.4 Ready
                        </Badge>
                        <Badge variant="warning" dot>
                          Syncing
                        </Badge>
                      </div>
                    </div>
                  )}

                  {comp.slug === 'kinetic-text' && (
                    <div className="modui-card-preview-viewport">
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textAlign: 'center', width: '100%', pointerEvents: 'auto' }}>
                        <div style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--text-primary)' }}>
                          <KineticText text="Interactive Wave" interactiveWave={true} />
                        </div>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--accent-primary)', background: 'rgba(54, 92, 245, 0.08)', padding: '0.2rem 0.6rem', border: '1px solid rgba(54, 92, 245, 0.18)', borderRadius: '999px' }}>
                          Hover the letters
                        </span>
                      </div>
                    </div>
                  )}

                  {comp.slug === 'number-ticker' && (
                    <div className="modui-card-preview-viewport">
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.5rem',
                        textAlign: 'center',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.65rem' }}>
                          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', letterSpacing: '-0.035em' }}>
                            <NumberTicker value={1420} prefix="$" suffix="/mo" />
                          </div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10B981', background: 'rgba(16, 185, 129, 0.12)', padding: '0.15rem 0.55rem', borderRadius: '999px', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                            +24.8%
                          </span>
                        </div>
                        <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
                          Monthly revenue
                        </span>
                      </div>
                    </div>
                  )}

                  {comp.slug === 'cylindrical-carousel' && (
                    <div className="modui-card-preview-surface">
                      <CylindricalCarousel
                        items={[
                          { id: '1', title: 'Spatial', tag: 'Core', color: '#27272A' },
                          { id: '2', title: 'Motion', tag: 'UI', color: '#3F3F46' },
                          { id: '3', title: 'Haptics', tag: 'Audio', color: '#18181B' },
                          { id: '4', title: 'Vector', tag: '3D', color: '#52525B' },
                        ]}
                        radius={88}
                        cardWidth={92}
                        cardHeight={112}
                        perspective={380}
                        tiltAngle={-4}
                        showControls={false}
                        showIndicators={false}
                        showDragHint={false}
                        autoplay={true}
                        autoplaySpeed={12}
                        style={{ minHeight: '172px', height: '172px', width: '100%' }}
                      />
                    </div>
                  )}

                  {comp.slug === 'floating-dock' && (
                    <div className="modui-card-preview-viewport">
                      <FloatingDock
                        items={[
                          {
                            id: '1',
                            label: 'Home',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                <polyline points="9 22 9 12 15 12 15 22" />
                              </svg>
                            ),
                          },
                          {
                            id: '2',
                            label: 'Explore',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                              </svg>
                            ),
                          },
                          {
                            id: '3',
                            label: 'Docs',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
                                <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
                              </svg>
                            ),
                          },
                          {
                            id: '4',
                            label: 'Terminal',
                            badge: '3',
                            badgeVariant: 'count',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="4 17 10 11 4 5" />
                                <line x1="12" x2="20" y1="19" y2="19" />
                              </svg>
                            ),
                          },
                          {
                            id: '5',
                            label: 'Settings',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="3" />
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                              </svg>
                            ),
                          },
                        ]}
                        baseSize={36}
                        variant={isDark ? 'dark' : 'solid'}
                      />
                    </div>
                  )}

                  {comp.slug === 'radial-orbit-hub' && (
                    <div className="modui-card-preview-viewport">
                      <RadialOrbitHub
                        items={[
                          {
                            id: 'search',
                            label: 'Search',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                              </svg>
                            ),
                          },
                          {
                            id: 'ai',
                            label: 'AI Core',
                            badge: 'AI',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
                              </svg>
                            ),
                          },
                          {
                            id: 'layers',
                            label: 'Layers',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                                <polyline points="2 17 12 22 22 17" />
                                <polyline points="2 12 12 17 22 12" />
                              </svg>
                            ),
                          },
                          {
                            id: 'terminal',
                            label: 'Terminal',
                            icon: (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="4 17 10 11 4 5" />
                                <line x1="12" x2="20" y1="19" y2="19" />
                              </svg>
                            ),
                          },
                        ]}
                        radius={42}
                        defaultOpen={true}
                        variant={isDark ? 'dark' : 'glass'}
                        showLabels={false}
                        soundEnabled={false}
                      />
                    </div>
                  )}

                  {comp.slug === 'fluid-elastic-accordion' && (
                    <div className="modui-card-preview-surface" style={{ padding: '8px' }}>
                      <FluidElasticAccordion
                        items={[
                          { id: '1', number: '01', title: 'Spatial', subtitle: 'WebGL 3D', color: '#365CF5', tag: 'Core' },
                          { id: '2', number: '02', title: 'Rotary', subtitle: 'Dial Wheel', color: '#FF735E', tag: 'Audio' },
                          { id: '3', number: '03', title: 'Neural', subtitle: 'Spring Mesh', color: '#10B981', tag: 'Physics' },
                        ]}
                        defaultActiveId="1"
                        orientation="horizontal"
                        variant={isDark ? 'dark' : 'light'}
                        trigger="hover"
                        soundEnabled={false}
                        expandedRatio={2.2}
                        style={{ height: '100%', minHeight: '156px', width: '100%', borderRadius: '8px' }}
                      />
                    </div>
                  )}

                  {comp.slug === 'before-after-slider' && (
                    <div className="modui-card-preview-surface">
                      <BeforeAfterSlider
                        variant={isDark ? 'dark' : 'light'}
                        mode="drag"
                        soundEnabled={false}
                        initialPosition={50}
                        showLabels={false}
                        style={{ width: '100%', height: '100%' }}
                      />
                    </div>
                  )}

                  {comp.slug === 'rotary-jog-wheel' && (
                    <div className="modui-card-preview-viewport">
                      <RotaryJogWheel
                        size="md"
                        defaultValue={58}
                        min={0}
                        max={100}
                        variant={isDark ? 'dark' : 'metallic'}
                        mode="bounded"
                        soundEnabled={false}
                        sublabel="VOL"
                      />
                    </div>
                  )}

                  {comp.slug === 'cyber-stream-matrix' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <CyberStreamMatrix
                        variant={isDark ? 'dark-obsidian' : 'studio-light'}
                        charset="hex"
                        speed={0.6}
                        density={1}
                        glow={true}
                        soundEnabled={false}
                        style={{ width: '100%', height: '100%' }}
                      />
                    </div>
                  )}

                  {comp.slug === 'aperture-iris-lens' && (
                    <div className="modui-card-preview-viewport">
                      <ApertureIrisLens
                        variant={isDark ? 'matte-obsidian' : 'studio-silver'}
                        bladesCount={9}
                        defaultValue={0.52}
                        compact={true}
                        showFStops={false}
                        soundEnabled={false}
                        style={{ transform: 'scale(0.55)', transformOrigin: 'center center' }}
                      />
                    </div>
                  )}

                  {comp.slug === 'chromatic-prism-card' && (
                    <div className="modui-card-preview-surface">
                      <ChromaticPrismCard
                        variant={isDark ? 'obsidian-prism' : 'sapphire-crystal'}
                        category="Quartz 01"
                        serialNumber="SPECIMEN 01"
                        compact={true}
                        soundEnabled={false}
                        maxTilt={10}
                      />
                    </div>
                  )}

                  {comp.slug === 'filmstrip-gallery' && (
                    <div className="modui-card-preview-surface">
                      <FilmstripGallery
                        variant={isDark ? 'cinema-dark' : 'studio-light'}
                        compact={true}
                        soundEnabled={false}
                      />
                    </div>
                  )}

                  {comp.slug === 'card-stack' && (
                    <div className="modui-card-preview-surface">
                      <CardStack
                        variant={isDark ? 'cinema-dark' : 'studio-light'}
                        compact={true}
                        soundEnabled={false}
                      />
                    </div>
                  )}

                  {comp.slug === 'timeline-roadmap' && (
                    <div className="modui-card-preview-surface" style={{ padding: '8px' }}>
                      <div style={{ width: '310px', transform: 'scale(0.85)', transformOrigin: 'center center' }}>
                        <TimelineRoadmap
                          variant={isDark ? 'cinema-dark' : 'studio-light'}
                          compact={true}
                          soundEnabled={false}
                        />
                      </div>
                    </div>
                  )}

                  {comp.slug === 'reel-tape-deck' && (
                    <div className="modui-card-preview-surface">
                      <ReelTapeDeck
                        variant={isDark ? 'dark-slate' : 'studio-light'}
                        compact={true}
                        soundEnabled={false}
                        autoPlay={true}
                        style={{ width: '100%', height: '100%' }}
                      />
                    </div>
                  )}

                  {comp.slug === 'story-timeline' && (
                    <div className="modui-card-preview-surface">
                      <StoryTimeline
                        variant={isDark ? 'instagram-dark' : 'editorial-paper'}
                        compact={true}
                        soundEnabled={false}
                        autoPlay={true}
                      />
                    </div>
                  )}

                  {comp.slug === 'polaroid' && (
                    <div className="modui-card-preview-viewport">
                      <Polaroid
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'dark-room' : 'studio-classic'}
                      />
                    </div>
                  )}

                  {comp.slug === 'spatial-gallery' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <SpatialGallery
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'studio-dark' : 'studio-light'}
                        autoPlay={true}
                        autoPlayInterval={3200}
                        showReflection={true}
                      />
                    </div>
                  )}

                  {comp.slug === 'page-turn-book' && (
                    <div className="modui-card-preview-surface">
                      <PageTurnBook
                        compact={true}
                        variant={isDark ? 'dark-obsidian' : 'studio-editorial'}
                        soundEnabled={false}
                        autoPlay={true}
                        autoPlayInterval={3200}
                        interactiveCurl={false}
                      />
                    </div>
                  )}

                  {comp.slug === 'point-cloud-morpher' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <PointCloudMorpher
                        compact={true}
                        theme={theme}
                        topology="torus"
                        variant={isDark ? 'cyber-violet' : 'deep-ice'}
                        particleCount={450}
                        showConstellations={false}
                        soundEnabled={false}
                        autoRotate={true}
                        interactiveVortex={true}
                      />
                    </div>
                  )}

                  {comp.slug === 'perspective-text-ribbon' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <PerspectiveTextRibbon
                        compact={true}
                        theme={theme}
                        orientation="dynamic"
                        variant={isDark ? 'cyber-indigo' : 'solar-flame'}
                        speed={1.0}
                        direction="forward"
                        soundEnabled={false}
                        interactiveScrub={true}
                      />
                    </div>
                  )}

                  {comp.slug === 'quantum-orbit-beacon' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <QuantumOrbitBeacon
                        compact={true}
                        theme={theme}
                        size="md"
                        state="optimal"
                        speed={1.0}
                        soundEnabled={false}
                        interactive={true}
                        showTelemetry={false}
                      />
                    </div>
                  )}

                  {comp.slug === 'cipher-glyph-matrix' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <CipherGlyphMatrix
                        text={['QUANTUM_CIPHER', 'SYNAPSE_MATRIX', 'NEURAL_ENCRYPT']}
                        charset="katakana"
                        choreography="wave"
                        variant={isDark ? 'matrix-emerald' : 'cyber-cyan'}
                        theme={theme}
                        compact={true}
                        bordered={false}
                        showHud={false}
                        speed={40}
                        soundEnabled={false}
                        scrambleOnHover={true}
                        style={{ width: '100%', height: '100%' }}
                      />
                    </div>
                  )}

                  {comp.slug === 'magnetic-roll-split-text' && (
                    <div className="modui-card-preview-surface">
                      <MagneticRollSplitText
                        text={['RESONANCE', 'PRECISION', 'KINETIC UI']}
                        variant={isDark ? 'editorial-dark' : 'studio-light'}
                        theme={theme}
                        choreography="wave"
                        compact={true}
                        speed={420}
                        stagger={30}
                        soundEnabled={false}
                        trigger="hover"
                      />
                    </div>
                  )}

                  {comp.slug === 'tactile-step-wizard' && (
                    <div className="modui-card-preview-surface" style={{ padding: '8px 12px', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: '100%', maxWidth: '320px' }}>
                        <TactileStepWizard
                          steps={[
                            {
                              id: '1',
                              title: 'Config',
                              content: (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-secondary)' }}>Region & Cluster</span>
                                    <span style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: '#10B981', fontWeight: 600 }}>● Active</span>
                                  </div>
                                  <div style={{ padding: '5px 8px', borderRadius: '6px', background: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF', border: '1px solid var(--border-default)', fontSize: '11px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span>us-east (Virginia)</span>
                                    <span style={{ fontSize: '9.5px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>12ms</span>
                                  </div>
                                </div>
                              ),
                            },
                            {
                              id: '2',
                              title: 'Cluster',
                              content: (
                                <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Edge node verified.</div>
                              ),
                            },
                            {
                              id: '3',
                              title: 'Deploy',
                            },
                          ]}
                          variant={isDark ? 'editorial' : 'studio'}
                          theme={theme}
                          compact={true}
                          bordered={false}
                          orientation="horizontal"
                          linear={false}
                          soundEnabled={false}
                          defaultStep={0}
                        />
                      </div>
                    </div>
                  )}

                  {comp.slug === 'magnetic-spotlight-reveal' && (
                    <div className="modui-card-preview-surface">
                      <MagneticSpotlightReveal compact={true} radius={48} />
                    </div>
                  )}

                  {comp.slug === 'terminal-code-diff' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        padding: '10px 12px',
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <div style={{ width: '100%', maxWidth: '350px' }}>
                        <TerminalCodeDiff
                          compact={true}
                          defaultTabId="diff"
                          soundEnabled={false}
                          variant={isDark ? 'studio-dark' : 'clean-light'}
                        />
                      </div>
                    </div>
                  )}

                  {comp.slug === 'flip-clock-countdown' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        padding: '10px 12px',
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <FlipClockCountdown
                        size="sm"
                        showDays={false}
                        soundEnabled={false}
                        variant={isDark ? 'dark-monolith' : 'clean-porcelain'}
                      />
                    </div>
                  )}

                  {comp.slug === 'interactive-signature-pad' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        padding: '12px 14px',
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <div style={{ width: '100%', maxWidth: '340px' }}>
                        <InteractiveSignaturePad
                          compact={true}
                          defaultSignature={true}
                          soundEnabled={false}
                          showPalette={false}
                          variant={isDark ? 'executive-dark' : 'porcelain-clean'}
                        />
                      </div>
                    </div>
                  )}

                  {comp.slug === 'spatial-hexahedron-deck' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      <SpatialHexahedronDeck
                        compact={true}
                        cubeSize={104}
                        showFaceNav={false}
                        autoRotate={true}
                        soundEnabled={false}
                        interactive={false}
                        variant={isDark ? 'cyber-obsidian' : 'clean-porcelain'}
                      />
                    </div>
                  )}

                  {comp.slug === 'interactive-live-avatar-stack' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '12px',
                      }}
                    >
                      <InteractiveLiveAvatarStack
                        compact={true}
                        size="md"
                        maxVisible={4}
                        showTooltips={false}
                        showInviteButton={true}
                        soundEnabled={false}
                        variant={isDark ? 'studio-glass' : 'clean-porcelain'}
                      />
                    </div>
                  )}

                  {comp.slug === 'tactile-color-palette-picker' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '8px',
                      }}
                    >
                      <TactileColorPalettePicker
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'studio-obsidian' : 'clean-porcelain'}
                      />
                    </div>
                  )}

                  {comp.slug === 'interactive-sentiment-rating-pill' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '10px 12px',
                      }}
                    >
                      <InteractiveSentimentRatingPill
                        compact={true}
                        defaultValue={5}
                        soundEnabled={false}
                        variant={isDark ? 'studio-obsidian' : 'clean-porcelain'}
                      />
                    </div>
                  )}

                  {comp.slug === 'interactive-reaction-pill-bar' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '12px',
                      }}
                    >
                      <InteractiveReactionPillBar
                        compact={true}
                        soundEnabled={false}
                        showTooltips={false}
                        variant={isDark ? 'studio-obsidian' : 'clean-porcelain'}
                      />
                    </div>
                  )}

                  {comp.slug === 'interactive-source-citations' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '8px 12px',
                      }}
                    >
                      <InteractiveSourceCitations
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'studio-obsidian' : 'clean-porcelain'}
                      />
                    </div>
                  )}

                  {comp.slug === 'prismatic-border-beam-button' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '12px',
                      }}
                    >
                      <PrismaticBorderBeamButton
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'obsidian-prism' : 'porcelain-aurora'}
                      >
                        Launch Workspace
                      </PrismaticBorderBeamButton>
                    </div>
                  )}

                  {comp.slug === 'interactive-popout-folder' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '6px 12px',
                      }}
                    >
                      <InteractivePopoutFolder
                        compact={true}
                        size="sm"
                        defaultOpen={true}
                        soundEnabled={false}
                        variant={isDark ? 'obsidian-glass' : 'cobalt-studio'}
                      />
                    </div>
                  )}

                  {comp.slug === 'interactive-pixel-transition-card' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '10px 12px',
                      }}
                    >
                      <InteractivePixelTransitionCard
                        compact={true}
                        gridSize={6}
                        pattern="ripple"
                        soundEnabled={false}
                        variant={isDark ? 'obsidian-matrix' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'reactor-border-peel-button' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '10px 12px',
                      }}
                    >
                      <ReactorBorderPeelButton
                        compact={true}
                        peelDistance={5}
                        soundEnabled={false}
                        variant={isDark ? 'chromatic-split' : 'phantom-edges'}
                      >
                        Reactor CTA
                      </ReactorBorderPeelButton>
                    </div>
                  )}

                  {comp.slug === 'cursor-spark-trail' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveCursorSparkTrail
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'prism-cyan' : 'monochrome'}
                      />
                    </div>
                  )}

                  {comp.slug === 'kinetic-border-card' && (
                    <div
                      className="modui-card-preview-surface"
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '10px 12px',
                      }}
                    >
                      <InteractiveKineticBorderCard
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'indigo-prism' : 'obsidian-silver'}
                      />
                    </div>
                  )}

                  {comp.slug === 'liquid-text-morph' && (
                    <div className="modui-card-preview-surface">
                      <InteractiveLiquidTextMorph
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'obsidian-white' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'magnetic-vector-grid' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveMagneticVectorGrid
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-field' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'ripple-tile-grid' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveRippleTileGrid
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-grid' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'focus-card-grid' && (
                    <div className="modui-card-preview-surface">
                      <InteractiveFocusCardGrid
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-focus' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'true-focus-text' && (
                    <div className="modui-card-preview-surface">
                      <InteractiveTrueFocusText
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-reticle' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'unfold-showcase-3d' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <Interactive3DUnfoldShowcase
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-console' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'sticky-feature-reveal' && (
                    <div className="modui-card-preview-surface" style={{ padding: '12px' }}>
                      <InteractiveStickyFeatureReveal
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-rail' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'constellation-canvas' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveConstellationCanvas
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-mesh' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'floating-testimonial-stack' && (
                    <div className="modui-card-preview-surface" style={{ padding: '14px' }}>
                      <InteractiveFloatingTestimonialStack
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-deck' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'fluid-ink-simulation' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveFluidInkSimulation
                        compact={true}
                        density="airy-light"
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-mist' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-shader-ribbon-plane' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLShaderRibbonPlane
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-silk' : 'porcelain-silk'}
                      />
                    </div>
                  )}

                  {comp.slug === 'pixel-trail-showcase' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractivePixelTrailShowcase
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-pixel' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-iridescent-blob' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLIridescentBlob
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-prism' : 'porcelain-prism'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-crystal-facet' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLCrystalFacet
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-sapphire' : 'porcelain-quartz'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-aurora-backdrop' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLAuroraBackdrop
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-aurora' : 'porcelain-aurora'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-silk-shader' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLSilkShader
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-silk' : 'porcelain-silk'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-shader-dither-hero' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLShaderDitherHero
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'cobalt-ink' : 'porcelain-ink'}
                      />
                    </div>
                  )}

                  {comp.slug === 'curved-curtain-preloader' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveCurvedCurtainPreloader
                        compact={true}
                        loop={true}
                        soundEnabled={false}
                        variant={isDark ? 'obsidian-curtain' : 'porcelain-curtain'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-faulty-terminal' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLFaultyTerminal
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'phosphor-emerald' : 'porcelain-crt'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-thermal-flow-hero' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLThermalFlowHero
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'infrared-studio' : 'porcelain-thermal'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-optical-caustics-hero' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLOpticalCausticsHero
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'ocean-caustics' : 'porcelain-caustics'}
                      />
                    </div>
                  )}

                  {comp.slug === 'webgl-kaleido-prism-hero' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InteractiveWebGLKaleidoPrismHero
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'prism-cobalt' : 'porcelain-prism'}
                      />
                    </div>
                  )}

                  {comp.slug === 'infinite-canvas-gallery' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <InfiniteCanvasGallery
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'dark-slate' : 'studio-light'}
                      />
                    </div>
                  )}

                  {comp.slug === 'magnetic-project-list' && (
                    <div className="modui-card-preview-surface">
                      <MagneticProjectList
                        compact={true}
                        soundEnabled={false}
                        variant={isDark ? 'dark-slate' : 'studio-light'}
                      />
                    </div>
                  )}

                  {comp.slug === 'neural-graph' && (
                    <div className="modui-card-preview-surface modui-card-preview-surface--bleed">
                      <NeuralGraph
                        variant={isDark ? 'dark-slate' : 'studio-light'}
                        compact={true}
                        soundEnabled={false}
                        autoPulse={true}
                        style={{ width: '100%', height: '100%' }}
                      />
                    </div>
                  )}
                </LazyPreviewStage>

                {/* 2. Structured Card Information */}
                <div className="modui-card-content">
                  <div className="modui-card-meta-row">
                    <span className="modui-card-category-badge">{comp.category}</span>
                    {comp.tags?.[0] && (
                      <span className="modui-card-tag-pill">{comp.tags[0]}</span>
                    )}
                  </div>
                  <h3 className="modui-card-title">
                    <a
                      href={`/components/${comp.slug}`}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onNavigate(`/components/${comp.slug}`);
                      }}
                    >
                      {comp.name}
                    </a>
                  </h3>

                  <div className="modui-card-action-bar">
                    <span className="modui-card-cta-link" style={{ marginLeft: 'auto' }}>
                      <span>Open component</span>
                      <svg className="modui-card-arrow-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            ))}
            </div>
            {remainingCount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2.25rem' }}>
                <button
                  type="button"
                  className="modui-secondary-btn"
                  onClick={() => setVisibleCount((prev) => prev + EXPLORER_BATCH_SIZE)}
                >
                  Show more ({remainingCount} remaining)
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="modui-empty-state">
            <p className="modui-empty-title">No components match “{searchQuery}”.</p>
            <p className="modui-empty-hint">Try a shorter word, or search by a tag like “3d”, “audio” or “gallery”.</p>
            <button
              className="modui-secondary-btn"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
            >
              Clear search and filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExplorerPage;
