import { useState } from 'react';
import { KeyRound, ShieldAlert, X, Eye, EyeOff, Trash2 } from 'lucide-react';
import { clearOrganizerKey, getOrganizerKey, setOrganizerKey } from '../services/api';
import { useToast } from '../context/ToastContext';

interface OrganizerKeyModalProps {
  open: boolean;
  reason?: string;
  onClose: () => void;
  onSaved?: () => void;
}

export function OrganizerKeyModal({ open, reason, onClose, onSaved }: OrganizerKeyModalProps) {
  const { showToast } = useToast();
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const hasExistingKey = Boolean(getOrganizerKey());

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    setOrganizerKey(trimmed);
    setKeyInput('');
    showToast('Organizer key saved for this browser session', 'success');
    onSaved?.();
    onClose();
  };

  const handleClear = () => {
    clearOrganizerKey();
    setKeyInput('');
    showToast('Organizer key cleared from session', 'info');
    onSaved?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="glass-card max-w-md w-full p-6 relative border-amber-500/30">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
          <ShieldAlert className="h-4 w-4" />
          Temporary Shared-Key Protection (Non-Production)
        </div>

        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-indigo-400" />
          Organizer Key Required
        </h2>

        <p className="mt-1.5 text-sm text-slate-400">
          {reason ||
            'Enter the server-configured ORGANIZER_KEY to access organizer APIs. The key is kept in sessionStorage only and is cleared automatically on HTTP 401.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Organizer Key (`x-organizer-key`)
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Enter ORGANIZER_KEY..."
                className="input-field pr-10 font-mono"
                autoFocus
                required
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                aria-label={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            {hasExistingKey ? (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300 hover:text-rose-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Key
              </button>
            ) : (
              <span className="text-[11px] text-slate-500">Stored in sessionStorage only</span>
            )}

            <div className="flex items-center gap-2">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Unlock Organizer
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
