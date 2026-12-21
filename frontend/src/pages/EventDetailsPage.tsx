import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Building2,
  Users,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Tag,
  Star,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import { EventItem, RegistrationItem } from '../types';
import { formatEventDate } from '../utils/format';
import { EventPoster } from '../components/EventPoster';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [attendeeName, setAttendeeName] = useState(user.name);
  const [attendeeEmail, setAttendeeEmail] = useState(user.email);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedReg, setConfirmedReg] = useState<RegistrationItem | null>(null);

  useEffect(() => {
    setAttendeeName(user.name);
    setAttendeeEmail(user.email);
  }, [user.name, user.email]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    api
      .getEvent(id)
      .then((data) => {
        if (active) setEvent(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Event not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;

    setFormError(null);
    setSubmitting(true);
    try {
      const registration = await api.registerForEvent(event.id, {
        attendeeName: attendeeName.trim(),
        attendeeEmail: attendeeEmail.trim(),
      });
      setConfirmedReg(registration);
      // Refresh event stats from backend
      const refreshed = await api.getEvent(event.id);
      setEvent(refreshed);
      showToast('Registration confirmed! Your digital QR ticket is ready.', 'success');
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Registration failed';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass-card h-[480px] animate-pulse bg-slate-900/50" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="glass-card p-10">
          <AlertCircle className="h-12 w-12 text-rose-400 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white">{error || 'Event not found'}</h2>
          <Link to="/events" className="btn-primary mt-6">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const isSoldOut = event.availableSeats <= 0;
  const fillPercent = Math.min(
    100,
    Math.round((event.registeredCount / Math.max(1, event.capacity)) * 100),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Event Discovery
      </Link>

      {/* Poster Hero */}
      <div className="glass-card overflow-hidden mb-8">
        <div className="relative h-64 sm:h-80 w-full bg-slate-900">
          <EventPoster
            src={event.posterUrl}
            alt={event.title}
            category={event.category}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/45 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="rounded-full bg-indigo-500/25 border border-indigo-400/40 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-md">
                {event.category}
              </span>
              {event.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-xs font-semibold text-amber-200 backdrop-blur-md">
                  <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                  Featured Event
                </span>
              )}
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${
                  isSoldOut
                    ? 'bg-rose-500/25 text-rose-200 border border-rose-500/40'
                    : 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                }`}
              >
                {isSoldOut ? 'Sold Out' : `${event.availableSeats} seats remaining`}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {event.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Content + Registration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Event Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-indigo-500/15 p-2.5 text-indigo-300">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Date</div>
                <div className="text-sm font-semibold text-white">{formatEventDate(event.date)}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-purple-500/15 p-2.5 text-purple-300">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Start Time</div>
                <div className="text-sm font-semibold text-white">{event.time}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-cyan-500/15 p-2.5 text-cyan-300">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Venue</div>
                <div className="text-sm font-semibold text-white">{event.venue}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-300">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Location</div>
                <div className="text-sm font-semibold text-white">{event.location}</div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="text-lg font-bold text-white mb-3">About this Event</h2>
            <p className="text-slate-300 leading-relaxed whitespace-pre-line">{event.description}</p>

            {event.tags.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-slate-500" />
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-slate-800/80 border border-slate-700/70 px-2.5 py-1 text-xs font-medium text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400">Hosted By</div>
              <div className="text-lg font-bold text-white mt-0.5">{event.organizerName}</div>
              <div className="text-xs text-slate-400">{event.organizerEmail}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Event Capacity</div>
              <div className="text-sm font-semibold text-indigo-300 flex items-center gap-1.5 sm:justify-end mt-0.5">
                <Users className="h-4 w-4" />
                {event.registeredCount} registered / {event.capacity} total
              </div>
            </div>
          </div>
        </div>

        {/* Right: Registration Card */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 sticky top-24 border-indigo-500/30">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">Event Registration</h2>
              <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                Free Entry
              </span>
            </div>

            {/* Capacity bar */}
            <div className="mb-5">
              <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                <span>{event.availableSeats} seats available</span>
                <span>{fillPercent}% claimed</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  style={{ width: `${fillPercent}%` }}
                />
              </div>
            </div>

            {confirmedReg ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-5 space-y-4 animate-slide-up">
                <div className="flex items-center gap-2.5 text-emerald-300">
                  <CheckCircle2 className="h-6 w-6 shrink-0" />
                  <div>
                    <div className="font-bold text-sm">You&apos;re Registered!</div>
                    <div className="text-xs text-emerald-200/80">
                      Ticket ID: <span className="font-mono font-semibold">{confirmedReg.id}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Your digital QR ticket has been generated and saved. Present it at the venue for
                  instant check-in.
                </p>
                <Link to={`/tickets/${confirmedReg.id}`} className="btn-primary w-full">
                  <Ticket className="h-4 w-4" />
                  View Digital QR Ticket
                </Link>
              </div>
            ) : isSoldOut ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-5 text-center">
                <AlertCircle className="h-8 w-8 text-rose-400 mx-auto mb-2" />
                <div className="font-bold text-white text-sm">Event Capacity Reached</div>
                <p className="text-xs text-slate-300 mt-1">
                  All {event.capacity} seats have been claimed for this event.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={attendeeEmail}
                    onChange={(e) => setAttendeeEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="input-field"
                  />
                </div>

                {formError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                    <span>{formError}</span>
                  </div>
                )}

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  {submitting ? 'Confirming Seat...' : 'Register & Generate QR Ticket'}
                </button>

                <p className="text-[11px] text-slate-500 text-center">
                  Instant confirmation · Unique QR ticket generated automatically
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
