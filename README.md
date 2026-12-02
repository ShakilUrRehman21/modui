# ModUI

> **Modular React 19 UI System • Thoughtful Interactions, Pure CSS & Zero Runtime Overhead**

ModUI is an open-source collection of production-grade, highly interactive React primitives designed with expressive physics-informed motion, synthesized Web Audio haptics, and zero external style dependencies. Every component is designed to be copied directly into your codebase with complete source ownership.

[![Live Demo](https://img.shields.io/badge/Demo-modui--six.vercel.app-blue.svg)](https://modui-six.vercel.app/)
[![GitHub Repo](https://img.shields.io/badge/GitHub-ShakilUrRehman21%2Fmodui-181717.svg?logo=github)](https://github.com/ShakilUrRehman21/modui)
[![React](https://img.shields.io/badge/React-19.0-61dafb.svg?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646cff.svg?logo=vite)](https://vitejs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-326%20Passing-green.svg?logo=vitest)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## Core Principles

- **Zero Runtime Style Dependencies:** Built strictly with standard CSS custom properties and native React APIs. No Tailwind, no Emotion, no styled-components, and no vendor lock-in.
- **Copy & Paste Architecture:** Every component is self-contained. Copy the `.tsx` and `.css` directly into your codebase and customize freely.
- **Physics-Informed Motion:** Realistic mechanical detents, non-linear spring expansions, magnetic cursor attraction, liquid bezier deformation, and velocity momentum.
- **Synthesized Web Audio Haptics:** Acoustic micro-ticks and mechanical feedback generated in real time using the native Web Audio API oscillators — zero external sound assets needed.
- **Accessible by Default:** Built to WCAG AA standards with visible focus rings, ARIA roles (`slider`, `tablist`, `menu`, `button`, `region`), keyboard navigation, and reduced-motion considerations.

---

## Published Modules (48 Primitives)

| Component | Category | Highlights | Source Directory |
| :--- | :--- | :--- | :--- |
| **Interactive Kinetic Border Card** | 3D & Interactive Showcase | Linear-inspired feature card with a pointer-tracking luminous border trace, subtle inner radial illumination, 3D micro-tilt, and Web Audio crystalline click chimes | `src/components/ui/kinetic-border-card` |
| **Interactive Cursor Spark Trail** | 3D & Interactive Showcase | 60fps HTML5 Canvas pointer-velocity vector ribbon combined with shockwave rings, radial geometric spark bursts on click, and Web Audio crystalline pop haptics | `src/components/ui/cursor-spark-trail` |
| **Reactor Border Peel Button** | Buttons and Actions | Modern CTA button with decorative corner brackets that peel outward with spring physics on hover to reveal a chromatic glowing frame underneath, 3D magnetic cursor tilt, and Web Audio metallic split haptics | `src/components/ui/reactor-border-peel-button` |
| **Interactive Pixel Transition Card** | 3D & Interactive Showcase | Staggered pixel-mosaic reveal card inspired by React Bits PixelTransition with random, diagonal, and ripple waves, configurable pixel shapes, and Web Audio shimmer arpeggios | `src/components/ui/pixel-transition-card` |
| **Interactive Popout Image Folder** | 3D & Interactive Showcase | 3D tactile image folder inspired by React Bits & Apple Finder where hovering or clicking parts the front pocket to fan out photo cards, and clicking any image opens a full-screen lightbox viewer | `src/components/ui/popout-folder` |
| **Prismatic Border Beam Button** | Buttons and Actions | Flagship SaaS hero CTA featuring an orbiting `@property` conic-gradient prismatic energy beam, cursor-reactive specular glass spotlight, 3D magnetic tilt, radial click pulse rings, and synthesized Web Audio crystal chimes | `src/components/ui/prismatic-border-beam-button` |
| **Interactive Source Citations** | Status & Indicators | AI search and RAG-grounded citation inspector featuring clickable inline grounding chips, live verbatim quote drawer, domain trust links, confidence scoring, keyboard stepping, and Web Audio crystal detent ticks | `src/components/ui/source-citations` |
| **Interactive Reaction Pill Bar** | Buttons and Actions | Multiplayer emoji reaction dock featuring spring-bounce toggle pills, rolling tabular counters, floating micro-spark activations, quick-add emoji popover, hover reactor tooltips, and ascending Web Audio marimba pop acoustics | `src/components/ui/reaction-pill-bar` |
| **Interactive Sentiment Rating Pill** | Buttons and Actions | Tactile customer sentiment and CSAT/NPS feedback scrubber featuring fluid elastic track transitions, expressive squash-and-stretch avatar emojis, temperature-responsive aura glow, qualitative tags drawer, and synthesized pentatonic musical chime arpeggios | `src/components/ui/sentiment-rating-pill` |
| **Tactile Color Palette Picker** | Buttons and Actions | Interactive chromatic token studio and mathematical color harmony generator featuring high-precision polar wheel scrubbing, live WCAG AA/AAA contrast telemetry, CSS custom property tokens, and synthesized micro-detent acoustics | `src/components/ui/color-palette-picker` |
| **Interactive Live Avatar Stack** | Status & Indicators | Multiplayer live presence and elastic peer capsule stack featuring overlapping avatar bubbles with spring expansion on hover, live pulsating status rings, rich hover inspection tooltips, overflow counters, and synthesized chime haptics | `src/components/ui/live-avatar-stack` |
| **Spatial Hexahedron Deck** | 3D & Showcase | 3D navigable isometric cube product stage in hardware-accelerated CSS 3D space with continuous pointer drag, momentum inertia damping, 6-face capability inspection, 1-click directional face snaps, and multi-angle exploded view | `src/components/ui/spatial-hexahedron-deck` |
| **Interactive Signature Pad** | Buttons and Actions | Studio-grade vector ink signature canvas with velocity-responsive stroke tapering, legal baseline guide, undo/redo stroke history, executive ink palette, and literal PNG image export with whitespace trimming | `src/components/ui/signature-pad` |
| **Flip Clock Countdown** | 3D & Showcase | 3D mechanical split-flap event countdown timer and precision clock featuring authentic folding leaf physics, realistic center axle hinge pins, perspective drop shadows, and synthesized Web Audio acoustic clacks | `src/components/ui/flip-clock` |
| **Terminal Code Diff Inspector** | 3D & Showcase | Developer landing page centerpiece featuring macOS traffic lights, multi-file code tabs, line hover highlighting, before/after diff reduction view (+/-), and working one-click copy with acoustic micro-haptics | `src/components/ui/terminal-diff` |
| **Magnetic Spotlight & Portal Reveal** | 3D & Showcase | Cursor-following fluid aperture mask that reveals vivid underlying product mockups or colored graphics through a dark schematic layer, featuring electric glowing border ring, zero latency lockstep tracking, and smooth return physics | `src/components/ui/magnetic-spotlight` |
| **Tactile Step Wizard** | Buttons and Actions | Production-grade multi-step form & onboarding wizard orchestrator featuring connected progress track nodes, step validation, fluid slide transitions, keyboard shortcuts (Enter to advance, Cmd/Ctrl+Backspace to return), and acoustic haptics | `src/components/ui/tactile-step-wizard` |
| **Magnetic Roll Split Text** | Typography & Motion | Tactile 3D tumbling character drum array inspired by vintage mechanical split-flap departure boards and luxury editorial typography, featuring staggered spring choreographies, duplicate face color inversions, and synthesized solenoid acoustics | `src/components/ui/magnetic-roll-split` |
| **Cipher Glyph Matrix** | Typography & Motion | High-velocity cryptographic typography scrambler and decoder featuring progressive wavefront algorithms, variable cryptographic charsets (Katakana, Hex, Binary, Runic), procedural audio tick DSP, and full Light/Dark mode styling | `src/components/ui/cipher-glyph` |
| **Quantum Orbit Beacon** | Status & Indicators | Multi-state orbital telemetry beacon featuring multi-ring counter-rotating particle orbits, pulsing event horizons, 4 live state presets, and synthetic quantum resonance haptics | `src/components/ui/quantum-orbit-beacon` |
| **3D Perspective Text Ribbon** | Typography & Motion | Continuous 3D kinetic typography ribbon curving through perspective space with interactive pointer tilt, 4 curated styling finishes, and synthetic typewriter chatter haptics | `src/components/ui/perspective-text` |
| **3D Point Cloud Mesh Morpher** | 3D & Showcase | Mathematical particle sculpture featuring 6 procedural geometries (Torus, Sphere, Mobius, Klein, Helix, Wave), spring-damped morphing transitions, and synthesized audio resonant chimes | `src/components/ui/point-cloud` |
| **3D Page Turn Book** | 3D & Showcase | Tactile 3D dual-page book featuring realistic paper curl geometry, dynamic subsurface shadows, interactive drag-to-flip, and synthesized binaural page rustle acoustics | `src/components/ui/page-turn` |
| **Spatial Gallery** | 3D & Showcase | 3D cylindrical spatial ribbon showcase with real-time ground mirror reflections, specular active glare, touch/drag scrubbing with deadzone protection, wheel scrub, procedural Web Audio acoustic clicks, and high-resolution inspection modal | `src/components/ui/spatial-gallery` |
| **Infinite Canvas Gallery** | 3D & Showcase | 360° infinite draggable media canvas with momentum fling physics, continuous friction decay, toroidal seamless coordinate wrapping, live mini-radar HUD, and Web Audio acoustic micro-haptics | `src/components/ui/infinite-canvas-gallery` |
| **Magnetic Project List** | 3D & Showcase | High-density editorial case study index with velocity-damped 3D cursor-following floating preview card, dynamic tilt physics, deliverable chips, and synthesized Web Audio micro-haptic ticks | `src/components/ui/magnetic-project-list` |
| **Polaroid Gallery** | 3D & Showcase | Tactile tabletop gallery with organic draggable scatter & toss physics, 3D card flipping between front photo and archival back metadata, authentic chemical film development animation, washi paper tape strips, and synthesized mechanical camera shutter acoustics | `src/components/ui/polaroid` |
| **Instagram Story Timeline** | 3D & Showcase | Authentic Instagram-style story reel with 9:16 smartphone viewport card, top segmented progress bars, 3D desktop carousel stage, tap navigation, press-to-pause, interactive voting polls, emoji reaction sliders, music visualizer stickers, and flying heart physics | `src/components/ui/story-timeline` |
| **Studio Reel-to-Reel Tape Deck** | 3D & Showcase | Dual rotating spools with dynamic tape pack thickness physics, twin ballistic galvanometer VU meters, tactile piano-key transport, manual scrub, and synthesized capstan motor hum & solenoid acoustics | `src/components/ui/tape-deck` |
| **Synaptic Neural Graph** | 3D & Showcase | Force-directed synaptic canvas lattice, Coulomb repulsion and Hooke spring tension, real-time action potential wave propagation, interactive node dragging, cluster filtering, and synthesized micro-tonal Web Audio haptics | `src/components/ui/neural-graph` |
| **Timeline Roadmap** | 3D & Showcase | Continuous progress spine, interactive milestone cards with status indicators (Shipped, In Progress, Planned), dual vertical/horizontal layouts, and synthesized acoustic latch haptics | `src/components/ui/timeline` |
| **Card Stack** | 3D & Showcase | Layered 3D card deck, calculated perspective offsets, smooth rotational fan spread on hover, tactile card fling spring physics, and synthesized paper flick audio haptics | `src/components/ui/card-stack` |
| **Filmstrip Gallery** | 3D & Showcase | Continuous 35mm cinematographic film reel gallery, calibrated sprocket perforations, pointer drag momentum scrub, frame elevation micro-interactions, full-bleed lightbox modal inspection, and synthesized analog ratchet & shutter haptics | `src/components/ui/filmstrip` |
| **Chromatic Prism Specimen Card** | 3D & Showcase | Optical quartz crystal card, 3D perspective gyro tilt, dynamic incident glare vector, subpixel RGB chromatic dispersion, millimeter vernier rule, and crystal chime haptics | `src/components/ui/prism` |
| **Mechanical Aperture Iris Lens** | 3D & Showcase | Precision optical camera iris, interlocking curved blades, rotary knurled ring drag, standard f-stops (f/1.4 - f/22), synthesized Web Audio brass leaf ratchet ticks, and dynamic SVG polygon clipping | `src/components/ui/aperture` |
| **Neural Cloth Mesh** | 3D & Showcase | 2D physical Verlet integration particle lattice, elastic structural constraints, 3D facet normal lighting, pointer turbulence wake, and harmonic breeze whoosh | `src/components/ui/cloth` |
| **Caustic Ripple Surface** | 3D & Showcase | 2D discrete wave propagation, real-time sunlight caustic light refraction, ambient idle raindrops, and synthesized acoustic droplet haptics | `src/components/ui/caustic-surface` |
| **Cyber Stream Matrix** | Typography & Motion | Generative 2D canvas stream, pointer shockwave repulsion physics, click particle bursts, and Web Audio synthesizer chirps | `src/components/ui/matrix` |
| **Rotary Jog Wheel** | Buttons and Actions | Circular scrub physics (`atan2`), momentum inertia deceleration, detent notch snapping, and synthesized micro-haptic audio ticks | `src/components/ui/rotary` |
| **Radial Orbit Hub** | Buttons and Actions | Radial action launcher, circular satellite bloom, rotational velocity momentum, default-closed tactile core, and haptic tones | `src/components/ui/radial-hub` |
| **Animated Button** | Buttons and Actions | Shimmer light pass, neon glow pulse, water ripple waves, magnetic cursor tracking, and arrow slides | `src/components/ui/button` |
| **Pulse Badge** | Status & Indicators | Live radar beacon pulse, compact status indicator tokens, and WCAG AA contrast compliance | `src/components/ui/badge` |
| **Kinetic Text** | Typography & Motion | Character-level GSAP split-text, real-time mouse proximity wave elevation, and kinetic character physics | `src/components/ui/motion` |
| **Number Ticker** | Typography & Motion | High-velocity rolling counter with tabular font figures, comma separators, and velocity damping | `src/components/ui/counter` |
| **Fluid Elastic Accordion** | 3D & Showcase | Non-linear spring expansion, dynamic liquid SVG bezier edge boundary deformation, and horizontal vs vertical layout | `src/components/ui/accordion` |
| **Before-After Slider** | 3D & Showcase | Hardware-accelerated clip-path masking, tactile circular glass handle, dual orientation, and center-snap haptic tick | `src/components/ui/slider` |
| **Tactile Floating Dock** | 3D & Showcase | macOS-inspired  dock with parabolic icon scaling, tactile hover lift, keyboard shortcuts, and accessible ARIA roles | `src/components/ui/dock` |
| **Cylindrical Carousel** | 3D & Showcase | 3D perspective carousel with rotational drag, depth-of-field blur, and click-to-focus card orientation | `src/components/ui/carousel` |

---

## Platform Features

- **Interactive Hero Stage:** Real-time component experimentation workbench featuring animated buttons, kinetic typography waves, subpixel clipping, and numerical rolling tickers.
- **Component Catalogue (`/components`):** Filterable module browser with real-time search, category filters, and live interactive previews.
- **Component Detail Inspector (`/components/:slug`):** Interactive prop playground with live controls, accessibility checklist, and multi-tab source viewer (`TSX`, `CSS`, `Usage`).
- **Documentation Guide (`/docs`):** Design token hierarchy, project file structure, and copy-paste integration walkthroughs.
- **Command Palette (`Ctrl+K` / `Cmd+K`):** Fast fuzzy search across all primitives, documentation chapters, and shortcuts.

---

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/ShakilUrRehman21/modui.git
cd modui
npm install
```

### Development Server

Start the local Vite dev server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Automated Test Suite

Run the full Vitest suite (all 81 unit tests):

```bash
npm test
```

### Production Build

Generate an optimized production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

## Component Integration Example

Each module in ModUI is self-contained. To integrate the **Rotary Jog Wheel**:

1. Copy `RotaryJogWheel.tsx` and `RotaryJogWheel.css` into your project's `components/ui/rotary/` directory.
2. Import and use it directly:

```tsx
import React, { useState } from 'react';
import { RotaryJogWheel } from '@/components/ui/rotary';

export function MasterVolumeControl() {
  const [volume, setVolume] = useState(64);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <RotaryJogWheel
        value={volume}
        onChange={(val) => setVolume(val)}
        min={0}
        max={100}
        step={1}
        mode="bounded"
        variant="metallic"
        label="Master Output"
        sublabel="LEVEL"
        soundEnabled={true}
        inertia={true}
      />
    </div>
  );
}
```

---

## Directory Structure

```
modui/
├── src/
│   ├── components/
│   │   ├── common/             # Command palette modal & shared utilities
│   │   ├── home/               # Hero section, Featured section, Sandbox, Stacked cards
│   │   ├── layout/             # Responsive Navbar, Mobile menu, Footer
│   │   └── ui/
│   │       ├── accordion/      # Fluid Elastic Accordion
│   │       ├── badge/          # Pulse Radar Badge
│   │       ├── button/         # Animated Button (shimmer, glow, ripple, magnetic)
│   │       ├── carousel/       # Cylindrical 3D Carousel
│   │       ├── caustic-surface/# Caustic Ripple Surface 2D water wave simulation
│   │       ├── counter/        # Number Ticker spring counter
│   │       ├── dock/           # Tactile Floating Dock
│   │       ├── matrix/         # Cyber Stream Matrix generative canvas
│   │       ├── motion/         # Kinetic Text character wave
│   │       ├── radial-hub/     # Radial Orbit Hub launcher
│   │       ├── rotary/         # Rotary Jog Wheel controller
│   │       └── slider/         # Before-After Split Slider
│   ├── pages/
│   │   ├── HomePage.tsx        # Hero interactive stage & featured cards
│   │   ├── ExplorerPage.tsx    # Full catalog browser & search filters
│   │   ├── ComponentDetailPage.tsx # Interactive playground & source code tabs
│   │   └── DocsPage.tsx        # Architecture guide & design tokens
│   ├── registry/               # Central component registry & raw sources
│   ├── index.css               # Design tokens, CSS variables, & typography
│   └── main.tsx                # Application root entry
├── dist/                       # Optimized production build
└── package.json
```

---

## Contributing

1. Fork the repository: [https://github.com/ShakilUrRehman21/modui](https://github.com/ShakilUrRehman21/modui)
2. Create your feature branch (`git checkout -b feat/new-primitive`)
3. Develop your component with strict TypeScript and pure CSS
4. Add unit tests (`*.test.tsx`)
5. Register the component in `src/registry/components.ts`
6. Commit and push your changes, then submit a Pull Request

---

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.
