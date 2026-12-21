import { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  X,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { clearOrganizerKey, getOrganizerKey, setOrganizerKey } from '../services/api';
import { useToast } from '../context/ToastContext';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

interface OrganizerKeyModalProps {
  open: boolean;
  initialError?: string;
  onClose: () => void;
  onSaved?: () => void;
}

type ModalState = 'idle' | 'loading' | 'error' | 'success';

export function OrganizerKeyModal({
  open,
  initialError,
  onClose,
  onSaved,
}: OrganizerKeyModalProps) {
  const { showToast } = useToast();
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState<ModalState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const hasExistingKey = Boolean(getOrganizerKey());

  useEffect(() => {
    if (open) {
      setKeyInput('');
      setShowKey(false);
      if (initialError) {
        setStatus('error');
        setErrorMessage(initialError);
      } else {
        setStatus('idle');
        setErrorMessage('');
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [open, initialError]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && status !== 'loading') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, status, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed || status === 'loading' || status === 'success') return;

    setStatus('loading');
    setErrorMessage('');

    try {
      const response = await fetch(`${API_BASE}/organizer/dashboard`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-organizer-key': trimmed,
        },
      });

      if (response.status === 401) {
        clearOrganizerKey();
        setStatus('error');
        setErrorMessage('Incorrect access key. Please check your key and try again.');
        requestAnimationFrame(() => {
          inputRef.current?.focus();
          inputRef.current?.select();
        });
        return;
      }

      if (!response.ok) {
        setStatus('error');
        setErrorMessage('Unable to verify your access key right now. Please try again.');
        return;
      }

      setOrganizerKey(trimmed);
      setStatus('success');
      showToast('Organizer access unlocked.', 'success');
      onSaved?.();

      closeTimerRef.current = window.setTimeout(() => {
        setKeyInput('');
        setStatus('idle');
        onClose();
      }, 650);
    } catch {
      setStatus('error');
      setErrorMessage('Unable to reach the server. Please check your connection and try again.');
    }
  };

  const handleClear = () => {
    clearOrganizerKey();
    setKeyInput('');
    setStatus('idle');
    setErrorMessage('');
    showToast('Organizer access locked.', 'info');
    onSaved?.();
    onClose();
  };

  const isBusy = status === 'loading' || status === 'success';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 backdrop-blur-md p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="organizer-access-title"
      aria-describedby="organizer-access-subtitle"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-slate-800/90 bg-slate-900/95 shadow-2xl shadow-black/60 backdrop-blur-xl overflow-hidden animate-slide-up">
        {/* Subtle top accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400" />

        <div className="p-6 sm:p-7">
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="absolute top-5 right-5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-40"
            aria-label="Close organizer access dialog"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Header */}
          <div className="flex flex-col items-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-cyan-400/20 border border-indigo-500/30 shadow-inner mb-4">
              <ShieldCheck className="h-6 w-6 text-indigo-300" />
            </div>

            <h2
              id="organizer-access-title"
              className="text-xl sm:text-2xl font-bold tracking-tight text-white"
            >
              Organizer Access
            </h2>
            <p id="organizer-access-subtitle" className="mt-1.5 text-sm text-slate-400 leading-relaxed">
              Welcome back! Enter your access key to manage your events.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="organizer-access-key"
                className="block text-xs font-semibold text-slate-300 mb-2"
              >
                Access key
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  ref={inputRef}
                  id="organizer-access-key"
                  type={showKey ? 'text' : 'password'}
                  value={keyInput}
                  onChange={(e) => {
                    setKeyInput(e.target.value);
                    if (status === 'error') {
                      setStatus('idle');
                      setErrorMessage('');
                    }
                  }}
                  placeholder="Enter your organizer access key"
                  autoComplete="current-password"
                  disabled={isBusy}
                  aria-invalid={status === 'error'}
                  aria-describedby={status === 'error' ? 'organizer-access-error' : undefined}
                  className={`input-field pl-10 pr-11 py-3 ${
                    status === 'error'
                      ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
                      : status === 'success'
                        ? 'border-emerald-500/70 focus:border-emerald-500 focus:ring-emerald-500/25'
                        : ''
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  disabled={isBusy}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/80 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-40"
                  aria-label={showKey ? 'Hide access key' : 'Show access key'}
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Incorrect-key / Error State */}
            {status === 'error' && errorMessage && (
              <div
                id="organizer-access-error"
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-950/45 px-3.5 py-2.5 text-xs text-rose-200 animate-fade-in"
              >
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success State */}
            {status === 'success' && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-950/45 px-3.5 py-2.5 text-xs text-emerald-200 animate-fade-in"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Access verified! Unlocking your organizer dashboard...</span>
              </div>
            )}

            {/* Actions */}
            <div className="pt-1 space-y-2.5">
              <button
                type="submit"
                disabled={isBusy || !keyInput.trim()}
                className="btn-primary w-full py-3 text-sm"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying access...
                  </>
                ) : status === 'success' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Access Unlocked
                  </>
                ) : (
                  'Unlock Organizer Dashboard'
                )}
              </button>

              <div className="flex items-center justify-between gap-2 pt-1">
                {hasExistingKey ? (
                  <button
                    type="button"
                    onClick={handleClear}
                    disabled={isBusy}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition-colors disabled:opacity-40"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Lock Access
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={onClose}
                  disabled={isBusy}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-800/70 hover:text-slate-200 transition-colors disabled:opacity-40"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800/80 bg-slate-950/60 px-6 py-3.5 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Lock className="h-3.5 w-3.5 text-indigo-400/80" />
          <span>Secure access for event organizers.</span>
        </div>
      </div>
    </div>
  );
}
