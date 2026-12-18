# ModUI

> **47 zero-dependency React 19 UI primitives with spring physics, pure CSS custom properties, and synthesized Web Audio haptics.**

[![Live Demo](https://img.shields.io/badge/Demo-modui.online-5C7CFF.svg)](https://modui.online/)
[![GitHub](https://img.shields.io/badge/GitHub-ShakilUrRehman21%2Fmodui-181717.svg?logo=github)](https://github.com/ShakilUrRehman21/modui)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg?logo=typescript)](https://www.typescriptlang.org/)
[![Vitest](https://img.shields.io/badge/Vitest-Tested-22c55e.svg?logo=vitest)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-zinc.svg)](https://opensource.org/licenses/MIT)

![ModUI — Tactile React UI primitives built for fluid motion](public/og-image.png)

### [Explore all 47 interactive components → modui.online/components](https://modui.online/components)

---

## Architecture & Principles

- **Zero Runtime Style Dependencies:** Built strictly with standard CSS custom properties and native React 19 APIs. No Tailwind, no Emotion, no styled-components, and no vendor lock-in.
- **Copy-Paste Source Ownership:** Every primitive is a self-contained `.tsx` and `.css` pair. Drop it into your repo, customize the tokens, and own every line.
- **Physics-Informed Motion:** Spring cubic-beziers, magnetic pointer tracking, 3D perspective transforms, and GPU-composited animations (`transform` & `opacity`).
- **Synthesized Web Audio Haptics:** Optional real-time acoustic feedback generated via native Web Audio API oscillators — zero external audio files.
- **Accessible by Default:** Semantic HTML, visible `:focus-visible` rings, ARIA attributes, keyboard navigation, and `prefers-reduced-motion` support.

---

## Featured Primitives

| Component | Category | Highlights | Live Demo |
| :--- | :--- | :--- | :--- |
| **Interactive WebGL Silk Shader** | Hero Sections | Three.js GLSL liquid silk hero section with procedural sheen, pointer ripple, and CTA slot | [Open](https://modui.online/components/webgl-silk-shader) |
| **Interactive WebGL Aurora Backdrop** | Hero Sections | Three.js GLSL flowing Aurora Borealis hero section with pointer light warp and CTA slot | [Open](https://modui.online/components/webgl-aurora-backdrop) |
| **Interactive WebGL Crystal Facet** | 3D & Interactive Showcase | Flat-shaded Three.js crystal polyhedron that morphs across 4 jewel cuts on click | [Open](https://modui.online/components/webgl-crystal-facet) |
| **Interactive WebGL Iridescent Blob** | 3D & Interactive Showcase | Real-time Three.js GLSL Fresnel shader sphere with drag-to-orbit inertia and harmonic pulse | [Open](https://modui.online/components/webgl-iridescent-blob) |
| **Interactive Pixel Trail Showcase** | 3D & Interactive Showcase | Decaying rounded, square, or circular pixel trails with click bursts | [Open](https://modui.online/components/pixel-trail-showcase) |
| **Interactive WebGL Shader Ribbon Plane** | 3D & Interactive Showcase | 3D perspective Three.js GLSL silk-wave lattice with pointer elevation field | [Open](https://modui.online/components/webgl-shader-ribbon-plane) |
| **Interactive Fluid Ink Simulation** | 3D & Interactive Showcase | Translucent airy-light fluid ink wisps with pointer swirl and click radial bursts | [Open](https://modui.online/components/fluid-ink-simulation) |
| **Interactive Floating Testimonial Stack** | 3D & Interactive Showcase | Spring-fanned portrait card deck paired with live quote and attribution switching | [Open](https://modui.online/components/floating-testimonial-stack) |
| **Interactive Constellation Canvas** | 3D & Interactive Showcase | 60fps HTML5 Canvas geometric constellation with cursor filaments and click bursts | [Open](https://modui.online/components/constellation-canvas) |
| **Interactive Sticky Feature Reveal** | 3D & Interactive Showcase | Split-pane walkthrough with sliding rail indicator synced to live preview | [Open](https://modui.online/components/sticky-feature-reveal) |
| **Interactive 3D Unfold Showcase** | 3D & Interactive Showcase | Isometric 3D console frame that unfolds flat with spring damping on scrub/wheel | [Open](https://modui.online/components/unfold-showcase-3d) |
| **Interactive True Focus Text** | Typography & Motion | Corner-bracket focus reticle that glides between words with blur isolation | [Open](https://modui.online/components/true-focus-text) |
| **Interactive Focus Card Grid** | 3D & Interactive Showcase | Multi-card showcase grid with luminous focus isolation and sibling blur | [Open](https://modui.online/components/focus-card-grid) |
| **Interactive Ripple Tile Grid** | 3D & Interactive Showcase | Tactile micro-tile mosaic with trailing hover glow and diamond shockwaves | [Open](https://modui.online/components/ripple-tile-grid) |
| **Interactive Magnetic Vector Grid** | 3D & Interactive Showcase | Cursor-tracking HTML5 Canvas vector matrix with radial shockwaves | [Open](https://modui.online/components/magnetic-vector-grid) |
| **Interactive Liquid Text Morph** | Typography & Motion | Hover-triggered SVG threshold cross-dissolve where words melt and reform | [Open](https://modui.online/components/liquid-text-morph) |
| **Interactive Kinetic Border Card** | 3D & Showcase | Pointer-tracked luminous border trace, inner radial glow, 3D micro-tilt | [Open](https://modui.online/components/kinetic-border-card) |
| **Interactive Cursor Spark Trail** | 3D & Showcase | 60fps HTML5 Canvas pointer-velocity ribbon + click shockwave & spark bursts | [Open](https://modui.online/components/cursor-spark-trail) |
| **Reactor Border Peel Button** | Buttons & Actions | Corner brackets peel outward with spring physics to reveal a glowing frame | [Open](https://modui.online/components/reactor-border-peel-button) |
| **Interactive Pixel Transition Card** | 3D & Showcase | Staggered pixel-mosaic reveal with random, diagonal, and ripple waves | [Open](https://modui.online/components/interactive-pixel-transition-card) |
| **Interactive Popout Image Folder** | 3D & Showcase | 3D tactile folder that fans out photo cards with a centered lightbox viewer | [Open](https://modui.online/components/interactive-popout-folder) |
| **Prismatic Border Beam Button** | Buttons & Actions | Orbiting `@property` conic-gradient energy beam and specular glass spotlight | [Open](https://modui.online/components/prismatic-border-beam-button) |
| **Interactive Signature Pad** | Buttons & Actions | Velocity-sensitive calligraphic ink canvas with SVG/PNG export | [Open](https://modui.online/components/interactive-signature-pad) |
| **Cylindrical Carousel** | 3D & Showcase | 3D cylindrical perspective stage with drag inertia and autoplay | [Open](https://modui.online/components/cylindrical-carousel) |

> Browse the full catalog of **58 primitives** at **[modui.online/components](https://modui.online/components)**.

---

## Quick Usage

Copy a component's `.tsx` and `.css` files into your project and import directly:

```tsx
import { useRef } from 'react';
import {
  ReactorBorderPeelButton,
  type ReactorBorderPeelButtonHandle,
} from '@/components/ui/reactor-border-peel-button';

export function HeroCTA() {
  const btnRef = useRef<ReactorBorderPeelButtonHandle>(null);

  return (
    <ReactorBorderPeelButton
      ref={btnRef}
      variant="chromatic-split"
      size="lg"
      magnetic
      soundEnabled
    >
      Explore Components
    </ReactorBorderPeelButton>
  );
}
```

---

## Local Development

```bash
git clone https://github.com/ShakilUrRehman21/modui.git
cd modui
npm install
npm run dev
```

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | TypeScript check, Vite production bundle, and SEO prerender (`49` routes) |
| `npm test` | Run Vitest component test suite |
| `npm run lint` | Run `oxlint` static analysis |

---

## Contributing

Contributions, new interactive primitives, and bug fixes are welcome:

1. **Fork** the repository and create a branch (`git checkout -b feat/my-primitive`).
2. Follow ModUI's core rules: **zero external CSS dependencies** (pure CSS custom properties) and **native Web Audio API** for any sound haptics.
3. Run `npm test` and `npm run build` to verify all tests, TypeScript checks, and SEO prerendering pass.
4. Open a **Pull Request** with a short description and preview.

## License

MIT © [ModUI](https://modui.online)
