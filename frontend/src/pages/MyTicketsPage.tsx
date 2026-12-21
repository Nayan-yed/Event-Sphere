import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, Search, CheckCircle2, Clock, Calendar, MapPin, ArrowRight, QrCode } from 'lucide-react';
import { api } from '../services/api';
import { RegistrationItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatEventDate } from '../utils/format';

export function MyTicketsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [emailInput, setEmailInput] = useState(user.email);
  const [ticketIdLookup, setTicketIdLookup] = useState('');
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchByEmail = async (email: string) => {
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getRegistrationsByEmail(email.trim());
      setRegistrations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setEmailInput(user.email);
    fetchByEmail(user.email);
  }, [user.email]);

  const handleEmailSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchByEmail(emailInput);
  };

  const handleDirectTicketLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = ticketIdLookup.trim().toUpperCase();
    if (clean) {
      navigate(`/tickets/${encodeURIComponent(clean)}`);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          Attendee Wallet
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">My Digital Tickets</h1>
        <p className="mt-1 text-sm text-slate-400">
          Access your confirmed event registrations and present your QR code at check-in.
        </p>
      </div>

      {/* Lookup controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <form onSubmit={handleEmailSearch} className="glass-card p-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Lookup registrations by email..."
              className="input-field pl-9"
              required
            />
          </div>
          <button type="submit" className="btn-primary shrink-0">
            Find Tickets
          </button>
        </form>

        <form onSubmit={handleDirectTicketLookup} className="glass-card p-4 flex gap-2">
          <div className="relative flex-1">
            <QrCode className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={ticketIdLookup}
              onChange={(e) => setTicketIdLookup(e.target.value)}
              placeholder="Open by Ticket ID (e.g. EVT-DEMO-1001)"
              className="input-field pl-9 font-mono uppercase"
            />
          </div>
          <button type="submit" className="btn-secondary shrink-0">
            Open Ticket
          </button>
        </form>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card h-36 animate-pulse bg-slate-900/50" />
          ))}
        </div>
      ) : error ? (
        <div className="glass-card p-8 text-center text-rose-300">{error}</div>
      ) : registrations.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Ticket className="h-12 w-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No registrations found</h3>
          <p className="mt-1 text-sm text-slate-400">
            No tickets were found for <span className="text-slate-200">{emailInput}</span>.
          </p>
          <Link to="/events" className="btn-primary mt-5">
            Discover Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {registrations.map((reg) => (
            <div
              key={reg.id}
              className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-indigo-500/40 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-0.5 rounded-md">
                    {reg.id}
                  </span>
                  {reg.checkedIn ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Checked In
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
                      <Clock className="h-3.5 w-3.5" />
                      Confirmed · Ready for Check-in
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-white">
                  {reg.event?.title ?? 'Event Registration'}
                </h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  {reg.event && (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                        {formatEventDate(reg.event.date)} · {reg.event.time}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-purple-400" />
                        {reg.event.location}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <Link to={`/tickets/${reg.id}`} className="btn-primary shrink-0">
                <QrCode className="h-4 w-4" />
                View QR Pass
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
