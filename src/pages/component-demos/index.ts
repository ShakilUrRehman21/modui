import React from 'react';

export interface ComponentDemoProps {
  theme?: 'light' | 'dark';
  /** Inert catalog rendering uses the same stage without controls or audio. */
  thumbnail?: boolean;
  /** A new interaction with the enclosing inert preview. Never used as a React key. */
  replayKey?: number;
  frameClock?: Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>;
}

export const DEMO_LOADERS = {
  'animated-button': () => import('./AnimatedButtonDemo'),
  'badge': () => import('./BadgeDemo'),
  'kinetic-text': () => import('./KineticTextDemo'),
  'number-ticker': () => import('./NumberTickerDemo'),
  'cylindrical-carousel': () => import('./CylindricalCarouselDemo'),
  'floating-dock': () => import('./FloatingDockDemo'),
  'radial-orbit-hub': () => import('./RadialOrbitHubDemo'),
  'fluid-elastic-accordion': () => import('./FluidElasticAccordionDemo'),
  'before-after-slider': () => import('./BeforeAfterSliderDemo'),
  'rotary-jog-wheel': () => import('./RotaryJogWheelDemo'),
  'cyber-stream-matrix': () => import('./CyberStreamMatrixDemo'),
  'aperture-iris-lens': () => import('./ApertureIrisLensDemo'),
  'chromatic-prism-card': () => import('./ChromaticPrismCardDemo'),
  'filmstrip-gallery': () => import('./FilmstripGalleryDemo'),
  'card-stack': () => import('./CardStackDemo'),
  'timeline-roadmap': () => import('./TimelineRoadmapDemo'),
  'reel-tape-deck': () => import('./ReelTapeDeckDemo'),
  'story-timeline': () => import('./StoryTimelineDemo'),
  'spatial-gallery': () => import('./SpatialGalleryDemo'),
  'page-turn-book': () => import('./PageTurnBookDemo'),
  'point-cloud-morpher': () => import('./PointCloudMorpherDemo'),
  'perspective-text-ribbon': () => import('./PerspectiveTextRibbonDemo'),
  'quantum-orbit-beacon': () => import('./QuantumOrbitBeaconDemo'),
  'infinite-canvas-gallery': () => import('./InfiniteCanvasGalleryDemo'),
  'magnetic-project-list': () => import('./MagneticProjectListDemo'),
  'polaroid': () => import('./PolaroidDemo'),
  'neural-graph': () => import('./NeuralGraphDemo'),
  'cipher-glyph-matrix': () => import('./CipherGlyphMatrixDemo'),
  'magnetic-roll-split-text': () => import('./MagneticRollSplitTextDemo'),
  'tactile-step-wizard': () => import('./TactileStepWizardDemo'),
  'magnetic-spotlight-reveal': () => import('./MagneticSpotlightRevealDemo'),
  'terminal-code-diff': () => import('./TerminalCodeDiffDemo'),
  'flip-clock-countdown': () => import('./FlipClockCountdownDemo'),
  'interactive-signature-pad': () => import('./InteractiveSignaturePadDemo'),
  'spatial-hexahedron-deck': () => import('./SpatialHexahedronDeckDemo'),
  'interactive-live-avatar-stack': () => import('./InteractiveLiveAvatarStackDemo'),
  'tactile-color-palette-picker': () => import('./TactileColorPalettePickerDemo'),
  'interactive-sentiment-rating-pill': () => import('./InteractiveSentimentRatingPillDemo'),
  'interactive-reaction-pill-bar': () => import('./InteractiveReactionPillBarDemo'),
  'interactive-source-citations': () => import('./InteractiveSourceCitationsDemo'),
  'prismatic-border-beam-button': () => import('./PrismaticBorderBeamButtonDemo'),
  'interactive-popout-folder': () => import('./InteractivePopoutFolderDemo'),
  'interactive-pixel-transition-card': () => import('./InteractivePixelTransitionCardDemo'),
  'reactor-border-peel-button': () => import('./ReactorBorderPeelButtonDemo'),
  'cursor-spark-trail': () => import('./InteractiveCursorSparkTrailDemo'),
  'kinetic-border-card': () => import('./InteractiveKineticBorderCardDemo'),
  'liquid-text-morph': () => import('./InteractiveLiquidTextMorphDemo'),
  'magnetic-vector-grid': () => import('./InteractiveMagneticVectorGridDemo'),
  'ripple-tile-grid': () => import('./InteractiveRippleTileGridDemo'),
  'focus-card-grid': () => import('./InteractiveFocusCardGridDemo'),
  'true-focus-text': () => import('./InteractiveTrueFocusTextDemo'),
  'unfold-showcase-3d': () => import('./Interactive3DUnfoldShowcaseDemo'),
  'sticky-feature-reveal': () => import('./InteractiveStickyFeatureRevealDemo'),
  'constellation-canvas': () => import('./InteractiveConstellationCanvasDemo'),
  'floating-testimonial-stack': () => import('./InteractiveFloatingTestimonialStackDemo'),
  'fluid-ink-simulation': () => import('./InteractiveFluidInkSimulationDemo'),
  'webgl-shader-ribbon-plane': () => import('./InteractiveWebGLShaderRibbonPlaneDemo'),
  'pixel-trail-showcase': () => import('./InteractivePixelTrailShowcaseDemo'),
  'webgl-iridescent-blob': () => import('./InteractiveWebGLIridescentBlobDemo'),
  'webgl-crystal-facet': () => import('./InteractiveWebGLCrystalFacetDemo'),
  'webgl-aurora-backdrop': () => import('./InteractiveWebGLAuroraBackdropDemo'),
  'webgl-silk-shader': () => import('./InteractiveWebGLSilkShaderDemo'),
  'webgl-shader-dither-hero': () => import('./InteractiveWebGLShaderDitherHeroDemo'),
  'curved-curtain-preloader': () => import('./InteractiveCurvedCurtainPreloaderDemo'),
  'webgl-faulty-terminal': () => import('./InteractiveWebGLFaultyTerminalDemo'),
  'webgl-thermal-flow-hero': () => import('./InteractiveWebGLThermalFlowHeroDemo'),
  'webgl-optical-caustics-hero': () => import('./InteractiveWebGLOpticalCausticsHeroDemo'),
  'webgl-kaleido-prism-hero': () => import('./InteractiveWebGLKaleidoPrismHeroDemo'),
  'halftone-reveal': () => import('./InteractiveHalftoneRevealDemo'),
  'liquid-drag': () => import('./InteractiveLiquidDragDemo'),
  'flex-carousel': () => import('./InteractiveFlexCarouselDemo'),
  'silk-ribbons': () => import('./InteractiveSilkRibbonsDemo'),
  'acid-squares': () => import('./InteractiveAcidSquaresDemo'),
  'split-monogram-preloader': () => import('./InteractiveSplitMonogramPreloaderDemo'),
  'constellation-preloader': () => import('./ConstellationPreloaderDemo'),
  'prism-comet-preloader': () => import('./InteractivePrismCometPreloaderDemo'),
  'particle-agent': () => import('./InteractiveParticleAgentDemo'),
};

type Demo = React.ComponentType<ComponentDemoProps>;
export const COMPONENT_DEMOS: Record<string, React.LazyExoticComponent<Demo>> =
  Object.fromEntries(Object.entries(DEMO_LOADERS).map(([slug, load]) => [
    slug, React.lazy<Demo>(load),
  ]));

export default COMPONENT_DEMOS;
