import { useState, useEffect } from 'react';
import { getApiKey, saveApiKey } from '../lib/storage';

interface SettingsModalProps {
  onClose: () => void;
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const [key, setKey] = useState(getApiKey() ?? '');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm rounded-xl border border-white/10 bg-surface p-7 animate-modal" style={{ boxShadow: 'var(--shadow-modal)' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-semibold text-text-primary">Settings</h3>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary text-lg cursor-pointer transition-colors duration-150 p-1 rounded-md hover:bg-white/5"
          >
            &times;
          </button>
        </div>

        <label className="text-[12px] font-medium text-text-secondary mb-2 block uppercase tracking-wider">Anthropic API Key</label>
        <input
          type="password"
          value={key}
          onChange={e => setKey(e.target.value)}
          placeholder="sk-ant-..."
          className="w-full px-4 py-3 rounded-lg bg-white/[0.03] border border-white/10 text-text-primary font-mono text-sm mb-1.5 focus:border-accent focus:outline-none transition-colors duration-150"
        />
        <p className="text-[10px] text-text-muted mb-6">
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
          className="w-full rounded-md bg-accent text-white font-medium text-sm py-3 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  );
}
