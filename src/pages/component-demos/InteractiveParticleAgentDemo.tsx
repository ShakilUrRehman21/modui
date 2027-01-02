import React, { useRef, useState } from 'react';
import {
  InteractiveParticleAgent,
  PARTICLE_AGENT_STATES,
  type ParticleAgentHandle,
  type ParticleAgentState,
} from '../../components/ui/particle-agent';
import { useThumbnailReplay } from './useThumbnailReplay';

export type DemoProps = import('./index').ComponentDemoProps;

export default function InteractiveParticleAgentDemo({
  theme,
  thumbnail = false,
  replayKey = 0,
  frameClock,
}: DemoProps) {
  const isDark = theme
    ? theme === 'dark'
    : typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';

  const [state, setState] = useState<ParticleAgentState>(
    thumbnail ? 'thinking' : 'idle'
  );
  const [followCursor, setFollowCursor] = useState<boolean>(true);
  const [manualLevel, setManualLevel] = useState<number>(0.65);
  const [useManualLevel, setUseManualLevel] = useState<boolean>(false);

  const agentRef = useRef<ParticleAgentHandle>(null);

  useThumbnailReplay(
    thumbnail,
    replayKey,
    () => {
      agentRef.current?.ripple(1.1);
    },
    false
  );

  const activeMeta =
    PARTICLE_AGENT_STATES.find((item) => item.id === state) ??
    PARTICLE_AGENT_STATES[0];

  return (
    <>
      <div className="modui-canvas-stage modui-canvas-stage--bleed">
        <div
          className="modui-bleed-surface"
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: isDark
              ? 'radial-gradient(65% 60% at 50% 42%, rgba(255, 255, 255, 0.045), transparent 72%), #040406'
              : 'radial-gradient(65% 60% at 50% 42%, rgba(37, 99, 235, 0.08), transparent 72%), #f5f7fb',
          }}
        >
          <InteractiveParticleAgent
            ref={agentRef}
            state={state}
            followCursor={followCursor}
            lightMode={!isDark}
            level={state === 'voice' && useManualLevel ? manualLevel : undefined}
            frameClock={frameClock}
          />
        </div>
      </div>

      {!thumbnail && (
        <div className="modui-controls-panel">
          <div className="modui-control-group">
            <label className="modui-control-label" htmlFor="particle-agent-state">
              Agent State
            </label>
            <select
              id="particle-agent-state"
              className="modui-control-select"
              value={state}
              title={activeMeta.description}
              onChange={(e) => setState(e.target.value as ParticleAgentState)}
            >
              {PARTICLE_AGENT_STATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="modui-control-group">
            <label className="modui-control-label">Interaction</label>
            <div className="modui-control-buttons">
              <button
                type="button"
                className={`modui-control-btn ${followCursor ? 'modui-control-btn--active' : ''}`}
                onClick={() => setFollowCursor((v) => !v)}
              >
                Follow Cursor
              </button>
              <button
                type="button"
                className="modui-control-btn"
                onClick={() => agentRef.current?.ripple(1.3)}
              >
                Ripple
              </button>
              <button
                type="button"
                className="modui-control-btn modui-control-btn--active"
                onClick={() => agentRef.current?.pulse()}
              >
                Pulse
              </button>
            </div>
          </div>

          {state === 'voice' && (
            <div className="modui-control-group">
              <label className="modui-control-label">
                Voice Level ({useManualLevel ? manualLevel.toFixed(2) : 'Auto'})
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  className="modui-control-range"
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={manualLevel}
                  onChange={(e) => {
                    setUseManualLevel(true);
                    setManualLevel(parseFloat(e.target.value));
                  }}
                />
                <button
                  type="button"
                  className={`modui-control-btn ${!useManualLevel ? 'modui-control-btn--active' : ''}`}
                  onClick={() => setUseManualLevel((v) => !v)}
                >
                  Auto
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
