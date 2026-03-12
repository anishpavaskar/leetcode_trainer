import { useState } from 'react';
import { saveApiKey } from '../lib/storage';

interface ApiKeySetupProps {
  onComplete: () => void;
}

export default function ApiKeySetup({ onComplete }: ApiKeySetupProps) {
  const [key, setKey] = useState('');

  const handleSubmit = () => {
    if (key.trim()) {
      saveApiKey(key.trim());
      onComplete();
    }
  };

  return (
    <div className="h-full flex items-center justify-center bg-bg animate-fade-in">
      <div className="w-full max-w-sm p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-accent mb-2">
          RECURSE
        </h1>
        <p className="text-sm text-text-secondary mb-6 leading-relaxed">
          Paste your Anthropic API key to enable AI diagnosis.
          Stored locally in your browser.
        </p>
        <p className="text-xs text-text-muted mb-6">
          <a
            href="https://console.anthropic.com/settings/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Get a key at console.anthropic.com
          </a>
        </p>
        <input
          type="password"
          value={key}
          onChange={e => setKey(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          placeholder="sk-ant-..."
          className="w-full px-4 py-3 rounded-lg bg-white/[0.03] border border-white/10 text-text-primary font-mono text-sm mb-4 focus:border-accent focus:outline-none transition-colors duration-150"
        />
        <button
          onClick={handleSubmit}
          disabled={!key.trim()}
          className="w-full rounded-md bg-accent text-white font-medium text-sm py-3 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Start Training
        </button>
      </div>
    </div>
  );
}
