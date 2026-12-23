import React, { useState, useEffect, useRef } from 'react';
import { trackCopyCode, trackComponentInstall, trackGithubClick } from '../lib/analytics';
import './SectionSidebar.css';
import './DocsPage.css';

interface DocsPageProps {
  onNavigate?: (path: string) => void;
  theme?: 'light' | 'dark';
}

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'quick-start', label: 'Quick start' },
  { id: 'philosophy', label: 'Architecture' },
  { id: 'frameworks', label: 'Frameworks' },
  { id: 'tokens', label: 'Design tokens' },
  { id: 'workflow', label: 'Component lifecycle' },
  { id: 'contributing', label: 'Contributing' },
];

interface ColorToken {
  name: string;
  variable: string;
  hex: string;
  role: string;
}

const DESIGN_TOKENS: ColorToken[] = [
  { name: 'Cobalt', variable: '--accent-primary', hex: '#365CF5', role: 'Primary actions, focus rings and brand' },
  { name: 'Cobalt Deep', variable: '--accent-primary-hover', hex: '#2747D9', role: 'Hover and pressed states' },
  { name: 'Porcelain', variable: '--bg-app', hex: '#F3F4F7', role: 'Application canvas' },
  { name: 'Surface', variable: '--bg-surface', hex: '#FFFFFF', role: 'Cards, dialogs and panels' },
  { name: 'Surface Subtle', variable: '--bg-surface-subtle', hex: '#ECEEF3', role: 'Insets, wells and hover fills' },
  { name: 'Hairline', variable: '--border-default', hex: '#DDE0E8', role: 'Default borders and dividers' },
  { name: 'Strong Border', variable: '--border-strong', hex: '#C5CAD6', role: 'Hovered and emphasised borders' },
  { name: 'Ink', variable: '--text-primary', hex: '#0E1322', role: 'Headings and body copy' },
  { name: 'Slate', variable: '--text-secondary', hex: '#5A6178', role: 'Supporting text and captions' },
  { name: 'Lilac', variable: '--c-lilac', hex: '#B9A8FF', role: 'Brand gradient end stop' },
  { name: 'Success', variable: '--color-success', hex: '#16A34A', role: 'Stable status and confirmations' },
  { name: 'Flare', variable: '--color-coral', hex: '#FF7A59', role: 'Live and in-progress indicators' },
];

export const DocsPage: React.FC<DocsPageProps> = ({ onNavigate }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('introduction');
  const [activePkgManager, setActivePkgManager] = useState<'npm' | 'pnpm' | 'bun' | 'yarn'>('npm');
  const [activeFramework, setActiveFramework] = useState<'next' | 'vite' | 'remix'>('next');
  const [tokenSearch, setTokenSearch] = useState<string>('');

  const navListRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const copyCode = (code: string, id: string, label?: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);

    trackCopyCode({
      component: 'docs',
      file: label || id,
      format: 'snippet',
      source: 'docs_page',
    });
  };

  const handleInstallCopy = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedId('install-cmd');
    setTimeout(() => setCopiedId(null), 2000);

    trackComponentInstall({
      component: 'react-peer-dependencies',
      package_manager: activePkgManager,
      method: 'cli',
    });
  };

  const scrollToSection = (id: string) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
  };

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const sections = Array.from(content.querySelectorAll<HTMLElement>('section[id]'));
    if (!sections.length) return;
    let frame = 0;
    const syncSection = () => {
      frame = 0;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const marker = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 24;
      const current = atEnd ? sections.at(-1) : sections.findLast(section =>
        section.getBoundingClientRect().top <= marker
      );
      setActiveSection(current?.id ?? NAV_ITEMS[0].id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(syncSection);
    };
    // Filters and framework tabs can move section boundaries without a scroll.
    const observer = new ResizeObserver(schedule);
    observer.observe(content);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    syncSection();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const list = navListRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !active) return;
    const bounds = list.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    if (row.left < bounds.left || row.right > bounds.right) {
      list.scrollLeft += row.left - bounds.left + (row.width - bounds.width) / 2;
    }
    if (row.top < bounds.top || row.bottom > bounds.bottom) {
      list.scrollTop += row.top - bounds.top + (row.height - bounds.height) / 2;
    }
  }, [activeSection]);

  const filteredTokens = DESIGN_TOKENS.filter(
    (t) =>
      t.name.toLowerCase().includes(tokenSearch.toLowerCase()) ||
      t.variable.toLowerCase().includes(tokenSearch.toLowerCase()) ||
      t.hex.toLowerCase().includes(tokenSearch.toLowerCase())
  );

  const getInstallCommand = () => {
    switch (activePkgManager) {
      case 'pnpm':
        return 'pnpm add lucide-react canvas-confetti';
      case 'bun':
        return 'bun add lucide-react canvas-confetti';
      case 'yarn':
        return 'yarn add lucide-react canvas-confetti';
      default:
        return 'npm install lucide-react canvas-confetti';
    }
  };

  return (
    <div className="modui-docs-page">
      <div className="frame">
        <div className="section-layout">
          {/* Sticky Sidebar Navigation */}
          <aside className="section-sidebar">
            <h2>Documentation</h2>
            <div ref={navListRef} role="navigation" aria-label="Documentation sections" data-lenis-prevent>
              {NAV_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-current={activeSection === item.id ? 'location' : undefined}
                  aria-controls={item.id}
                  onClick={() => scrollToSection(item.id)}
                >
                  {item.label}
                  <span aria-hidden="true">{String(idx + 1).padStart(2, '0')}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Main Content Column */}
          <div ref={contentRef} className="modui-docs-content">
            <header className="manual">
              <h1>Developer guide</h1>
              <p>Set up your project, copy a component and adapt its styles.</p>
              <div>{['quick-start','frameworks','tokens'].map((id,i)=>
                <button key={id} onClick={()=>scrollToSection(id)}>{['Quick start','Frameworks','Design tokens'][i]} ↓</button>)}</div>
            </header>
            {/* Section 1: Introduction */}
            <section id="introduction" className="modui-docs-card">
              <div className="modui-docs-card-header">
                <span className="modui-docs-section-tag">Overview</span>
                <h2 className="modui-docs-section-title">Introduction to ModUI</h2>
              </div>
              <p className="modui-docs-p">
                ModUI is a thoughtfully engineered collection of expressive, production-ready React UI primitives.
                It is built around a singular core tenet: <strong>Modular UI, thoughtfully engineered</strong>.
              </p>
              <p className="modui-docs-p">
                Unlike monolithic UI frameworks that require heavy <code>node_modules</code> runtime wrappers, inflexible CSS-in-JS compilers, and opinionated bundler plugins, ModUI delivers self-contained TypeScript components paired with pure, predictable CSS custom properties.
              </p>

              {/* 3 Core Architecture Guarantees */}
              <div className="modui-docs-callout-grid">
                <div className="modui-docs-callout-item">
                  <div className="modui-docs-callout-tag">FOUNDATION</div>
                  <h4 className="modui-docs-callout-heading">Zero Runtime Baggage</h4>
                  <p className="modui-docs-callout-body">
                    No runtime styling libraries, emotion caches, or complex theme providers. Native CSS custom properties handle theming instantly at zero bundle overhead.
                  </p>
                </div>

                <div className="modui-docs-callout-item">
                  <div className="modui-docs-callout-tag">ARCHITECTURE</div>
                  <h4 className="modui-docs-callout-heading">Complete Source Ownership</h4>
                  <p className="modui-docs-callout-body">
                    Every primitive is a single file or clean folder dropped directly into your codebase. You retain 100% control over layout, styling, and behavior.
                  </p>
                </div>

                <div className="modui-docs-callout-item">
                  <div className="modui-docs-callout-tag">PERFORMANCE</div>
                  <h4 className="modui-docs-callout-heading">On-demand previews</h4>
                  <p className="modui-docs-callout-body">
                    Catalog previews load as you scroll near them. Switch to list view to browse without running demos.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2: Quick Start & Peer Dependencies */}
            <section id="quick-start" className="modui-docs-card">
              <div className="modui-docs-card-header">
                <span className="modui-docs-section-tag">Setup</span>
                <h2 className="modui-docs-section-title">Quick Start & Peer Dependencies</h2>
              </div>
              <p className="modui-docs-p">
                Because ModUI avoids heavyweight runtime styling engines, the only dependencies you need in your project are standard React peer packages used by specific primitives (such as icons and canvas effects):
              </p>

              {/* Interactive Terminal Box */}
              <div className="modui-code-container">
                <div className="modui-code-header">
                  <div className="modui-docs-pkg-tabs" role="tablist" aria-label="Package Manager">
                    {(['npm', 'pnpm', 'bun', 'yarn'] as const).map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        className={`modui-docs-pkg-tab ${activePkgManager === pm ? 'modui-docs-pkg-tab--active' : ''}`}
                        onClick={() => setActivePkgManager(pm)}
                      >
                        {pm}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="modui-docs-copy-action"
                    onClick={() => handleInstallCopy(getInstallCommand())}
                  >
                    <span>{copiedId === 'install-cmd' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="modui-code-pre" data-lenis-prevent>
                  <code>{getInstallCommand()}</code>
                </pre>
              </div>

              <div className="modui-docs-alert modui-docs-alert--tip">
                <div className="modui-docs-alert-icon">💡</div>
                <div className="modui-docs-alert-content">
                  <strong>Installation Tip:</strong> You only need to install peer dependencies required by the specific primitives you choose to use. For example, if you only use <code>RotaryJogWheel</code> or <code>TimelineRoadmap</code>, they require zero external packages beyond React.
                </div>
              </div>
            </section>

            {/* Section 3: Copy-Paste Architecture */}
            <section id="philosophy" className="modui-docs-card">
              <div className="modui-docs-card-header">
                <span className="modui-docs-section-tag">Philosophy</span>
                <h2 className="modui-docs-section-title">The Copy-Paste Architecture</h2>
              </div>
              <p className="modui-docs-p">
                Every component lives independently within <code>src/components/ui/&lt;name&gt;</code>.
                You copy the component TSX and its companion CSS file straight into your repository:
              </p>

              <div className="modui-code-container">
                <div className="modui-code-header">
                  <span>Project structure</span>
                  <button
                    type="button"
                    className="modui-docs-copy-action"
                    onClick={() =>
                      copyCode(
                        `your-project/
├── src/
│   ├── components/
│   │   └── ui/
│   │       ├── radial-hub/
│   │       │   ├── RadialOrbitHub.tsx
│   │       │   ├── RadialOrbitHub.css
│   │       │   └── index.ts
│   │       ├── rotary/
│   │       │   ├── RotaryJogWheel.tsx
│   │       │   ├── RotaryJogWheel.css
│   │       │   └── index.ts
│   │       ├── tape-deck/
│   │       │   ├── ReelTapeDeck.tsx
│   │       │   ├── ReelTapeDeck.css
│   │       │   └── index.ts
│   │       ├── neural-graph/
│   │       │   ├── NeuralGraph.tsx
│   │       │   ├── NeuralGraph.css
│   │       │   └── index.ts`,
                        'structure',
                        'Directory Structure'
                      )
                    }
                  >
                    <span>{copiedId === 'structure' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="modui-code-pre" data-lenis-prevent>{`your-project/
├── src/
│   ├── components/
│   │   └── ui/
│   │       ├── radial-hub/
│   │       │   ├── RadialOrbitHub.tsx
│   │       │   ├── RadialOrbitHub.css
│   │       │   └── index.ts
│   │       ├── rotary/
│   │       │   ├── RotaryJogWheel.tsx
│   │       │   ├── RotaryJogWheel.css
│   │       │   └── index.ts
│   │       ├── tape-deck/
│   │       │   ├── ReelTapeDeck.tsx
│   │       │   ├── ReelTapeDeck.css
│   │       │   └── index.ts
│   │       ├── neural-graph/
│   │       │   ├── NeuralGraph.tsx
│   │       │   ├── NeuralGraph.css
│   │       │   └── index.ts`}</pre>
              </div>

              {/* Step Flow */}
              <div className="modui-docs-steps-row">
                <div className="modui-docs-step">
                  <span className="modui-docs-step-badge">STEP 01</span>
                  <h5>Pick Primitive</h5>
                  <p>Browse the interactive catalog and find the component tailored to your interaction pattern.</p>
                </div>
                <div className="modui-docs-step">
                  <span className="modui-docs-step-badge">STEP 02</span>
                  <h5>Copy Files</h5>
                  <p>Copy the clean self-contained <code>.tsx</code> and <code>.css</code> files into your project folder.</p>
                </div>
                <div className="modui-docs-step">
                  <span className="modui-docs-step-badge">STEP 03</span>
                  <h5>Customize Tokens</h5>
                  <p>Adjust CSS variables for colors, easing, and borders to harmonize with your existing brand identity.</p>
                </div>
              </div>
            </section>

            {/* Section 4: Framework Integration */}
            <section id="frameworks" className="modui-docs-card">
              <div className="modui-docs-card-header">
                <span className="modui-docs-section-tag">Integration</span>
                <h2 className="modui-docs-section-title">Framework Integration</h2>
              </div>
              <p className="modui-docs-p">
                ModUI components are universal React 18 & 19 components compatible with all modern frontend architectures.
              </p>

              {/* Framework Tabs */}
              <div className="modui-docs-framework-bar">
                {(['next', 'vite', 'remix'] as const).map((fw) => (
                  <button
                    key={fw}
                    type="button"
                    className={`modui-docs-fw-btn ${activeFramework === fw ? 'modui-docs-fw-btn--active' : ''}`}
                    onClick={() => setActiveFramework(fw)}
                  >
                    {fw === 'next' && 'Next.js (App Router)'}
                    {fw === 'vite' && 'Vite & React 19'}
                    {fw === 'remix' && 'Remix & Astro'}
                  </button>
                ))}
              </div>

              {activeFramework === 'next' && (
                <div className="modui-code-container">
                  <div className="modui-code-header">
                    <span>app/dashboard/page.tsx (Next.js App Router)</span>
                    <button
                      type="button"
                      className="modui-docs-copy-action"
                      onClick={() =>
                        copyCode(
                          `'use client';

import React, { useState } from 'react';
import { RotaryJogWheel } from '@/components/ui/rotary/RotaryJogWheel';
import '@/components/ui/rotary/RotaryJogWheel.css';

export default function AudioConsolePage() {
  const [volume, setVolume] = useState(65);

  return (
    <main className="p-8 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-6">Mastering Console</h1>
      <RotaryJogWheel
        value={volume}
        onChange={setVolume}
        size="lg"
        variant="metallic"
        sublabel="GAIN"
      />
    </main>
  );
}`,
                          'next-example',
                          'Next.js Example'
                        )
                      }
                    >
                      <span>{copiedId === 'next-example' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="modui-code-pre" data-lenis-prevent>{`'use client';

import React, { useState } from 'react';
import { RotaryJogWheel } from '@/components/ui/rotary/RotaryJogWheel';
import '@/components/ui/rotary/RotaryJogWheel.css';

export default function AudioConsolePage() {
  const [volume, setVolume] = useState(65);

  return (
    <main className="p-8 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-6">Mastering Console</h1>
      <RotaryJogWheel
        value={volume}
        onChange={setVolume}
        size="lg"
        variant="metallic"
        sublabel="GAIN"
      />
    </main>
  );
}`}</pre>
                </div>
              )}

              {activeFramework === 'vite' && (
                <div className="modui-code-container">
                  <div className="modui-code-header">
                    <span>src/App.tsx (Vite / React 19)</span>
                    <button
                      type="button"
                      className="modui-docs-copy-action"
                      onClick={() =>
                        copyCode(
                          `import React from 'react';
import { NeuralGraph } from './components/ui/neural-graph/NeuralGraph';
import './components/ui/neural-graph/NeuralGraph.css';

export function App() {
  return (
    <div className="container">
      <NeuralGraph
        variant="studio-light"
        autoPulse={true}
        showControls={true}
      />
    </div>
  );
}`,
                          'vite-example',
                          'Vite Example'
                        )
                      }
                    >
                      <span>{copiedId === 'vite-example' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="modui-code-pre" data-lenis-prevent>{`import React from 'react';
import { NeuralGraph } from './components/ui/neural-graph/NeuralGraph';
import './components/ui/neural-graph/NeuralGraph.css';

export function App() {
  return (
    <div className="container">
      <NeuralGraph
        variant="studio-light"
        autoPulse={true}
        showControls={true}
      />
    </div>
  );
}`}</pre>
                </div>
              )}

              {activeFramework === 'remix' && (
                <div className="modui-code-container">
                  <div className="modui-code-header">
                    <span>app/routes/_index.tsx (Remix / React Router)</span>
                    <button
                      type="button"
                      className="modui-docs-copy-action"
                      onClick={() =>
                        copyCode(
                          `import { LinksFunction } from '@remix-run/node';
import { ReelTapeDeck } from '~/components/ui/tape-deck/ReelTapeDeck';
import tapeDeckStyles from '~/components/ui/tape-deck/ReelTapeDeck.css?url';

export const links: LinksFunction = () => [
  { rel: 'stylesheet', href: tapeDeckStyles },
];

export default function Index() {
  return <ReelTapeDeck variant="studio-light" autoPlay={true} />;
}`,
                          'remix-example',
                          'Remix Example'
                        )
                      }
                    >
                      <span>{copiedId === 'remix-example' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="modui-code-pre" data-lenis-prevent>{`import { LinksFunction } from '@remix-run/node';
import { ReelTapeDeck } from '~/components/ui/tape-deck/ReelTapeDeck';
import tapeDeckStyles from '~/components/ui/tape-deck/ReelTapeDeck.css?url';

export const links: LinksFunction = () => [
  { rel: 'stylesheet', href: tapeDeckStyles },
];

export default function Index() {
  return <ReelTapeDeck variant="studio-light" autoPlay={true} />;
}`}</pre>
                </div>
              )}
            </section>

            {/* Section 5: Design Tokens & Theming */}
            <section id="tokens" className="modui-docs-card">
              <div className="modui-docs-card-header">
                <span className="modui-docs-section-tag">Tokens</span>
                <h2 className="modui-docs-section-title">Design Tokens & Theming System</h2>
              </div>
              <p className="modui-docs-p">
                ModUI is styled entirely through standard CSS custom properties. Click any swatch below to copy its variable name directly into your clipboard:
              </p>

              {/* Live Search for Tokens */}
              <div className="modui-docs-token-search-bar">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Filter color tokens (e.g. Cobalt, border, canvas)..."
                  value={tokenSearch}
                  onChange={(e) => setTokenSearch(e.target.value)}
                  className="modui-docs-token-input"
                />
              </div>

              {/* Interactive Token Swatches Grid */}
              <div className="modui-docs-swatches-grid">
                {filteredTokens.map((token) => (
                  <button
                    key={token.variable}
                    type="button"
                    className="modui-docs-swatch-card"
                    onClick={() => copyCode(token.variable, token.variable, token.name)}
                    title={`Click to copy ${token.variable}`}
                  >
                    <div className="modui-docs-swatch-preview" style={{ backgroundColor: token.hex }} />
                    <div className="modui-docs-swatch-info">
                      <div className="modui-docs-swatch-top">
                        <span className="modui-docs-swatch-name">{token.name}</span>
                        <span className="modui-docs-swatch-hex">{token.hex}</span>
                      </div>
                      <code className="modui-docs-swatch-var">{token.variable}</code>
                      <span className="modui-docs-swatch-role">{token.role}</span>
                    </div>
                    {copiedId === token.variable && (
                      <span className="modui-docs-swatch-toast">Copied!</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Global CSS Tokens Specification Block */}
              <div className="modui-code-container" style={{ marginTop: '1.75rem' }}>
                <div className="modui-code-header">
                  <span>Token definitions in index.css</span>
                  <button
                    type="button"
                    className="modui-docs-copy-action"
                    onClick={() =>
                      copyCode(
                        `:root {
  --bg-app: #F3F4F7;
  --bg-surface: #FFFFFF;
  --bg-surface-subtle: #ECEEF3;
  --border-default: #DDE0E8;
  --border-strong: #C5CAD6;
  --accent-primary: #365CF5;
  --accent-primary-hover: #2747D9;
  --text-primary: #0E1322;
  --text-secondary: #5A6178;
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 20px;
  --font-sans: 'Geist Variable', 'Inter', system-ui, sans-serif;
  --font-mono: 'Geist Mono Variable', ui-monospace, monospace;
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
}`,
                        'tokens-spec',
                        'Tokens Spec'
                      )
                    }
                  >
                    <span>{copiedId === 'tokens-spec' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="modui-code-pre" data-lenis-prevent>{`:root {
  --bg-app: #F3F4F7;
  --bg-surface: #FFFFFF;
  --bg-surface-subtle: #ECEEF3;
  --border-default: #DDE0E8;
  --border-strong: #C5CAD6;
  --accent-primary: #365CF5;
  --accent-primary-hover: #2747D9;
  --text-primary: #0E1322;
  --text-secondary: #5A6178;
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 20px;
  --font-sans: 'Geist Variable', 'Inter', system-ui, sans-serif;
  --font-mono: 'Geist Mono Variable', ui-monospace, monospace;
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
}`}</pre>
              </div>
            </section>

            {/* Section 6: Component Lifecycle */}
            <section id="workflow" className="modui-docs-card">
              <div className="modui-docs-card-header">
                <span className="modui-docs-section-tag">Craft</span>
                <h2 className="modui-docs-section-title">Incremental Component Workflow</h2>
              </div>
              <p className="modui-docs-p">
                Every primitive in the ModUI catalogue is created through an engineering cycle:
              </p>

              <ol className="modui-docs-ordered-list">
                <li>
                  <strong>Standalone TypeScript Contract:</strong> Define exhaustive interface props, variant types, and sensible defaults with zero internal framework ties.
                </li>
                <li>
                  <strong>Physics & Micro-Interactions:</strong> Implement physics springs, drag detents, pointer capture, and synthesized audio cues.
                </li>
                <li>
                  <strong>Automated Vitest Test Suite:</strong> Write unit and integration tests verifying rendering, ARIA attributes, callbacks, and keyboard interactions.
                </li>
                <li>
                  <strong>Catalog Documentation:</strong> Register metadata in <code>COMPONENT_REGISTRY</code> with dedicated TSX, CSS, and Usage code tabs.
                </li>
                <li>
                  <strong>Browser & Mobile Verification:</strong> Test real-world browser execution at 375px mobile, tablet, and 1440px desktop breakpoints.
                </li>
              </ol>
            </section>

            {/* Section 7: Contributing & Community */}
            <section id="contributing" className="modui-docs-card">
              <div className="modui-docs-card-header">
                <span className="modui-docs-section-tag">Open source</span>
                <h2 className="modui-docs-section-title">Contributing Guidelines & Community</h2>
              </div>
              <p className="modui-docs-p">
                ModUI is completely open source under the permissive MIT license. We welcome contributions, bug reports, and new primitive proposals from creative engineers worldwide.
              </p>

              <div className="modui-docs-contrib-actions">
                <a
                  href="https://github.com/ShakilUrRehman21/modui"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="modui-cta-btn"
                  onClick={() => trackGithubClick({ location: 'footer' })}
                  style={{ textDecoration: 'none' }}
                >
                  <span>View the repository</span>
                  <span style={{ marginLeft: '0.4rem' }}>↗</span>
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocsPage;
