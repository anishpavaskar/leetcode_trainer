import { useState } from 'react';
import { saveApiKey, getFreeTrialRemaining, isFreeTrialExhausted } from '../lib/storage';

interface ApiKeySetupProps {
  onComplete: () => void;
  onFreeTrial: () => void;
}

export default function ApiKeySetup({ onComplete, onFreeTrial }: ApiKeySetupProps) {
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [key, setKey] = useState('');
  const remaining = getFreeTrialRemaining();
  const exhausted = isFreeTrialExhausted();

  const handleSubmit = () => {
    if (key.trim()) {
      saveApiKey(key.trim());
      onComplete();
    }
  };

  return (
    <div className="h-full flex items-center justify-center bg-bg animate-fade-in">
      <div className="w-full max-w-sm p-8">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2" style={{ fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #58a6ff, #388bfd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          RECURSE
        </h1>
        <p className="text-sm text-text-secondary mb-8 leading-relaxed">
          Diagnostic trainer for LeetCode pattern recognition.
          Find out where you actually get stuck.
        </p>

        {!showKeyInput ? (
          <div className="space-y-3">
            {/* Free trial CTA */}
            {!exhausted ? (
              <button
                onClick={onFreeTrial}
                className="w-full rounded-md bg-accent text-white font-medium text-sm py-3 cursor-pointer transition-all duration-150 hover:brightness-110"
              >
                Start Free Session
              </button>
            ) : (
              <div className="rounded-md border border-warning/30 bg-warning/5 px-4 py-3 text-sm text-warning text-center">
                Free trial complete. Add your API key to continue.
              </div>
            )}

            {!exhausted && (
              <p className="text-[11px] text-text-muted text-center">
                {remaining} free problem{remaining !== 1 ? 's' : ''} remaining — no API key needed
              </p>
            )}

            {/* API key option */}
            <button
              onClick={() => setShowKeyInput(true)}
              className="w-full rounded-md border border-white/10 text-text-secondary font-medium text-sm py-3 cursor-pointer transition-all duration-150 hover:bg-white/5 hover:text-text-primary"
            >
              I have an API key
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-text-muted">
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                Get a key at console.anthropic.com
              </a>
              {' '}— stored locally in your browser.
            </p>
            <input
              type="password"
              value={key}
              onChange={e => setKey(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="sk-ant-..."
              autoFocus
              className="w-full px-4 py-3 rounded-lg bg-white/[0.03] border border-white/10 text-text-primary font-mono text-sm focus:border-accent focus:outline-none transition-colors duration-150"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowKeyInput(false)}
                className="flex-1 rounded-md border border-white/10 text-text-secondary font-medium text-sm py-3 cursor-pointer transition-all duration-150 hover:bg-white/5"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={!key.trim()}
                className="flex-1 rounded-md bg-accent text-white font-medium text-sm py-3 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Start Training
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
