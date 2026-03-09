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
    <div className="h-full flex items-center justify-center bg-bg">
      <div className="w-full max-w-md p-8 border border-border bg-surface">
        <h1 className="text-xl font-mono font-bold text-accent mb-1">
          RECURSE
        </h1>
        <p className="text-xs font-sans italic text-text-secondary mb-4">
          you keep making the same mistakes until you see them
        </p>
        <p className="text-sm text-text-secondary mb-2">
          Paste your Anthropic API key to enable AI diagnosis.
          Stored locally in your browser. Never sent anywhere except Anthropic's API.
        </p>
        <p className="text-xs text-text-secondary mb-6">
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
          className="w-full px-3 py-2 bg-bg border border-border text-text-primary font-mono text-sm mb-4 focus:border-accent focus:outline-none"
        />
        <button
          onClick={handleSubmit}
          disabled={!key.trim()}
          className="w-full py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-400"
        >
          START TRAINING →
        </button>
      </div>
    </div>
  );
}
