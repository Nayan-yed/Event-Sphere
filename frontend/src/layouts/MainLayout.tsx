import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Compass,
  Ticket,
  LayoutDashboard,
  QrCode,
  PlusCircle,
  Menu,
  X,
  UserCheck,
  CalendarRange,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RoleSwitcherModal } from '../components/RoleSwitcherModal';
import { OrganizerKeyModal } from '../components/OrganizerKeyModal';
import {
  getOrganizerKey,
  ORGANIZER_KEY_UPDATED_EVENT,
  ORGANIZER_UNAUTHORIZED_EVENT,
} from '../services/api';

export function MainLayout() {
  const { user, switchRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [keyModalReason, setKeyModalReason] = useState<string | undefined>(undefined);
  const [hasKey, setHasKey] = useState(() => Boolean(getOrganizerKey()));
  const [authEpoch, setAuthEpoch] = useState(0);

  useEffect(() => {
    const onUnauthorized = () => {
      setHasKey(false);
      setKeyModalReason(
        'Your organizer request returned HTTP 401. Please enter the valid server ORGANIZER_KEY.',
      );
      setKeyModalOpen(true);
    };
    const onKeyUpdated = () => {
      setHasKey(Boolean(getOrganizerKey()));
    };
    window.addEventListener(ORGANIZER_UNAUTHORIZED_EVENT, onUnauthorized);
    window.addEventListener(ORGANIZER_KEY_UPDATED_EVENT, onKeyUpdated);
    return () => {
      window.removeEventListener(ORGANIZER_UNAUTHORIZED_EVENT, onUnauthorized);
      window.removeEventListener(ORGANIZER_KEY_UPDATED_EVENT, onKeyUpdated);
    };
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith('/organizer') && !getOrganizerKey()) {
      setKeyModalReason(
        'Organizer routes require the server-configured ORGANIZER_KEY (temporary shared-key protection).',
      );
      setKeyModalOpen(true);
    }
  }, [location.pathname]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
    }`;

  const handleQuickToggle = () => {
    const next = user.role === 'organizer' ? 'attendee' : 'organizer';
    switchRole(next);
    if (next === 'organizer') {
      navigate('/organizer');
    } else {
      navigate('/events');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-navy-950/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-extrabold tracking-tight text-white leading-none">
                  Event<span className="text-indigo-400">Sphere</span>
                </span>
                <span className="text-[10px] font-medium text-slate-400 tracking-wide">
                  One Platform. Every Event.
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/events" className={navLinkClass}>
                <Compass className="h-4 w-4" />
                Discover
              </NavLink>
              <NavLink to="/tickets" className={navLinkClass}>
                <Ticket className="h-4 w-4" />
                My Tickets
              </NavLink>
              <NavLink to="/organizer" end className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" />
                Organizer
              </NavLink>
              <NavLink to="/organizer/events" className={navLinkClass}>
                <CalendarRange className="h-4 w-4" />
                Manage Events
              </NavLink>
              <NavLink to="/organizer/checkin" className={navLinkClass}>
                <QrCode className="h-4 w-4" />
                QR Check-in
              </NavLink>
            </nav>

            {/* Right Controls */}
            <div className="hidden md:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setKeyModalReason(undefined);
                  setKeyModalOpen(true);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  hasKey
                    ? 'border-emerald-500/35 bg-emerald-950/40 text-emerald-200 hover:border-emerald-400/60'
                    : 'border-amber-500/35 bg-amber-950/30 text-amber-200 hover:border-amber-400/60'
                }`}
                title="Temporary Shared Organizer Key (Non-Production)"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>{hasKey ? 'Key Set' : 'Org Key'}</span>
              </button>

              <button
                type="button"
                onClick={() => setRoleModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-500/50 transition-colors"
                title="Demo Authentication (Non-Production)"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    user.role === 'organizer' ? 'bg-purple-400' : 'bg-emerald-400'
                  }`}
                />
                <span className="capitalize font-semibold">{user.role}</span>
                <span className="text-slate-500">|</span>
                <span className="text-amber-300/90 text-[10px] uppercase tracking-wider">Demo</span>
              </button>

              {user.role === 'organizer' ? (
                <Link to="/organizer/events/new" className="btn-primary !py-2 !px-3.5 text-xs">
                  <PlusCircle className="h-4 w-4" />
                  Create Event
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleQuickToggle}
                  className="btn-secondary !py-2 !px-3.5 text-xs"
                >
                  <UserCheck className="h-4 w-4 text-purple-400" />
                  Switch to Organizer
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-800 bg-navy-900/95 backdrop-blur-xl px-4 py-4 space-y-2 animate-fade-in">
            <div className="flex flex-col gap-1">
              <NavLink to="/events" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <Compass className="h-4 w-4" />
                Discover Events
              </NavLink>
              <NavLink to="/tickets" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <Ticket className="h-4 w-4" />
                My Tickets
              </NavLink>
              <NavLink
                to="/organizer"
                end
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <LayoutDashboard className="h-4 w-4" />
                Organizer Dashboard
              </NavLink>
              <NavLink
                to="/organizer/events"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <CalendarRange className="h-4 w-4" />
                Manage Events
              </NavLink>
              <NavLink
                to="/organizer/checkin"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <QrCode className="h-4 w-4" />
                QR Check-in
              </NavLink>
            </div>
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setRoleModalOpen(true);
                }}
                className="btn-secondary text-xs flex-1"
              >
                Role: {user.role} (Demo)
              </button>
              <Link
                to="/organizer/events/new"
                onClick={() => setMobileOpen(false)}
                className="btn-primary text-xs flex-1"
              >
                <PlusCircle className="h-4 w-4" />
                Create Event
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet key={authEpoch} />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-navy-950/90 mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <span className="text-lg font-extrabold text-white">
                  Event<span className="text-indigo-400">Sphere</span>
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-400 max-w-md leading-relaxed">
                Universal event management platform connecting organizers and attendees across
                hackathons, conferences, workshops, meetups, corporate events, and community
                gatherings.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Built for WeMakeDevs Winter Hacks 2026 · Local-first with AWS-ready architecture
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                For Attendees
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li>
                  <Link to="/events" className="hover:text-indigo-300 transition-colors">
                    Browse Events
                  </Link>
                </li>
                <li>
                  <Link to="/tickets" className="hover:text-indigo-300 transition-colors">
                    My Digital Tickets
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                For Organizers
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li>
                  <Link to="/organizer" className="hover:text-indigo-300 transition-colors">
                    Analytics Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/organizer/events/new" className="hover:text-indigo-300 transition-colors">
                    Create an Event
                  </Link>
                </li>
                <li>
                  <Link to="/organizer/checkin" className="hover:text-indigo-300 transition-colors">
                    QR Ticket Check-in
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} EventSphere. One Platform. Every Event.</span>
            <span>Demo authentication is active for local evaluation (non-production).</span>
          </div>
        </div>
      </footer>

      <RoleSwitcherModal open={roleModalOpen} onClose={() => setRoleModalOpen(false)} />
      <OrganizerKeyModal
        open={keyModalOpen}
        reason={keyModalReason}
        onClose={() => setKeyModalOpen(false)}
        onSaved={() => {
          setHasKey(Boolean(getOrganizerKey()));
          if (!location.pathname.endsWith('/new')) setAuthEpoch((n) => n + 1);
        }}
      />
    </div>
  );
}
