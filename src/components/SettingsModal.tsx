import { useState, useEffect } from 'react';
import { getApiKey, saveApiKey } from '../lib/storage';

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const [key, setKey] = useState(getApiKey());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSave = () => {
    saveApiKey(key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="w-full max-w-sm p-6 border border-border bg-surface" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-mono font-bold text-text-primary">SETTINGS</h3>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary text-lg cursor-pointer"
          >
            &times;
          </button>
        </div>

        <label className="text-xs font-mono text-text-secondary mb-2 block">Anthropic API Key</label>
        <input
          type="password"
          value={key}
          onChange={e => setKey(e.target.value)}
          placeholder="sk-ant-..."
          className="w-full px-3 py-2 bg-bg border border-border text-text-primary font-mono text-sm mb-1 focus:border-accent focus:outline-none"
        />
        <p className="text-[10px] text-text-secondary mb-4">
          <a
            href="https://console.anthropic.com/settings/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Get a key at console.anthropic.com
          </a>
        </p>

        <button
          onClick={handleSave}
          disabled={!key.trim()}
          className="w-full py-2 bg-accent text-black font-mono font-bold text-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-400"
        >
          {saved ? 'SAVED' : 'SAVE'}
        </button>
      </div>
    </div>
  );
}
