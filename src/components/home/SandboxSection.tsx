import React, { useEffect, useState } from 'react';
import { trackCopyCode, trackComponentInstall } from '../../lib/analytics';
import './SandboxSection.css';

interface SandboxSectionProps {
  onNavigate: (path: string) => void;
}

export const SandboxSection: React.FC<SandboxSectionProps> = ({ onNavigate }) => {
  const [bottomActiveTab, setBottomActiveTab] = useState<'tsx' | 'css' | 'usage'>('usage');
  const [bottomCopied, setBottomCopied] = useState(false);
  const [cliCopied, setCliCopied] = useState(false);
  const [pkgManager, setPkgManager] = useState<'npm' | 'pnpm' | 'bun' | 'yarn'>('npm');
  const [rawTsx, setRawTsx] = useState<string>('');
  const [rawCss, setRawCss] = useState<string>('');

  useEffect(() => {
    let active = true;
    Promise.all([
      import('../ui/button/AnimatedButton.tsx?raw'),
      import('../ui/button/AnimatedButton.css?raw'),
    ]).then(([tsxMod, cssMod]) => {
      if (!active) return;
      setRawTsx(tsxMod.default);
      setRawCss(cssMod.default);
    });
    return () => {
      active = false;
    };
  }, []);

  const getBottomCode = () => {
    if (bottomActiveTab === 'tsx') return rawTsx;
    if (bottomActiveTab === 'css') return rawCss;
    return "import { AnimatedButton } from './AnimatedButton';\n\nexport function SubmitAction() {\n  return (\n    <AnimatedButton variant=\"shimmer\" type=\"submit\">\n      Save changes\n    </AnimatedButton>\n  );\n}";
  };

  const getBottomCodeLabel = () => {
    if (bottomActiveTab === 'tsx') return 'AnimatedButton.tsx';
    if (bottomActiveTab === 'css') return 'AnimatedButton.css';
    return 'Usage.tsx';
  };

  const handleBottomCopy = (text: string, label?: string) => {
    navigator.clipboard.writeText(text);
    if (label === 'Peer Dependency Command') {
      setCliCopied(true);
      setTimeout(() => setCliCopied(false), 2000);
    } else {
      setBottomCopied(true);
      setTimeout(() => setBottomCopied(false), 2000);
    }

    const isCli = label === 'Peer Dependency Command';
    trackCopyCode({
      component: isCli ? 'react-peer-dependencies' : 'animated-button',
      file: label || getBottomCodeLabel(),
      format: isCli ? 'terminal_command' : 'full_component',
      source: 'homepage_sandbox',
    });

    if (isCli) {
      trackComponentInstall({
        component: 'react-peer-dependencies',
        package_manager: pkgManager,
        method: 'cli',
      });
    }
  };

  const command = pkgManager + (pkgManager === 'npm' ? ' install' : ' add') + ' lucide-react canvas-confetti';
  const code = getBottomCode();

  return (
    <section className="modui-architecture-sandbox-section">
      <div className="modui-container integration-grid">
        <div>
          <h2>Make it <em>yours.</em></h2>
          <ol>
            <li><strong>Find the right motion</strong>Try a component and tune its settings in the preview.</li>
            <li><strong>Copy the files</strong>Save the TypeScript and CSS together in your project.</li>
            <li><strong>Match your design</strong>Import the component and adjust its props and styles.</li>
          </ol>
          <button className="integration-docs" onClick={() => onNavigate('/docs')}>Read the setup guide &rarr;</button>
        </div>
        <div className="integration-editor">
          <div className="integration-bar">
            {(['usage', 'tsx', 'css'] as const).map(tab => (
              <button key={tab} aria-pressed={bottomActiveTab === tab}
                onClick={() => { setBottomActiveTab(tab); setBottomCopied(false); }}>
                {{ usage: 'Usage.tsx', tsx: 'AnimatedButton.tsx', css: 'AnimatedButton.css' }[tab]}
              </button>
            ))}
            <button className="integration-copy" disabled={!code} onClick={() => handleBottomCopy(code)}>
              {bottomCopied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre key={bottomActiveTab} data-lenis-prevent><code>{code.split('\n').map((line, n) => (
            <span className="integration-line" key={n}>{bottomActiveTab === 'usage'
              ? line.split(/("[^"]*"|'[^']*'|\b(?:import|from|export|function|return|AnimatedButton)\b)/g)
                .map((token, j) => j % 2 === 0 ? token : /^["']/.test(token)
                  ? <i key={j}>{token}</i> : <b key={j}>{token}</b>)
              : line}</span>
          ))}</code></pre>
          <div className="integration-bar">
            <span>Optional peer packages</span>
            {(['npm', 'pnpm', 'bun', 'yarn'] as const).map(pm => (
              <button key={pm} aria-pressed={pm === pkgManager}
                onClick={() => { setPkgManager(pm); setCliCopied(false); }}>{pm}</button>
            ))}
          </div>
          <div className="integration-command">
            <code>{command}</code>
            <button className="integration-copy" onClick={() => handleBottomCopy(command, 'Peer Dependency Command')}>
              {cliCopied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SandboxSection;
