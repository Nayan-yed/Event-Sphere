import { useState } from 'react';
import { ShieldAlert, User, Briefcase, X, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';

interface RoleSwitcherModalProps {
  open: boolean;
  onClose: () => void;
}

export function RoleSwitcherModal({ open, onClose }: RoleSwitcherModalProps) {
  const { user, switchRole, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  if (!open) return null;

  const handleSelectRole = (role: UserRole) => {
    switchRole(role);
    const nextName = role === 'organizer' ? 'EventSphere Host' : 'Alex Rivera';
    const nextEmail = role === 'organizer' ? 'organizer@eventsphere.demo' : 'alex.rivera@example.com';
    setName(nextName);
    setEmail(nextEmail);
    showToast(`Switched to ${role === 'organizer' ? 'Organizer' : 'Attendee'} demo mode`, 'success');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    updateProfile({ name: name.trim(), email: email.trim().toLowerCase() });
    showToast('Demo profile updated', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="glass-card max-w-md w-full p-6 relative border-indigo-500/30">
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
          Demo Authentication (Non-Production)
        </div>
        <h2 className="text-xl font-bold text-white">Switch Role & Demo Profile</h2>
        <p className="mt-1 text-sm text-slate-400">
          Instantly toggle between Attendee and Organizer workspaces to demonstrate the complete EventSphere lifecycle.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelectRole('attendee')}
            className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all ${
              user.role === 'attendee'
                ? 'border-indigo-500 bg-indigo-500/15 text-white shadow-lg shadow-indigo-500/10'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <User className="h-5 w-5 text-indigo-400" />
              {user.role === 'attendee' && <Check className="h-4 w-4 text-indigo-400" />}
            </div>
            <div>
              <div className="font-semibold text-sm">Attendee</div>
              <div className="text-xs text-slate-400">Browse, register & QR tickets</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectRole('organizer')}
            className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all ${
              user.role === 'organizer'
                ? 'border-purple-500 bg-purple-500/15 text-white shadow-lg shadow-purple-500/10'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <Briefcase className="h-5 w-5 text-purple-400" />
              {user.role === 'organizer' && <Check className="h-4 w-4 text-purple-400" />}
            </div>
            <div>
              <div className="font-semibold text-sm">Organizer</div>
              <div className="text-xs text-slate-400">Create, analytics & QR check-in</div>
            </div>
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-3 border-t border-slate-800 pt-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Demo Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
