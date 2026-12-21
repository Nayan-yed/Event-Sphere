import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Pencil,
  Trash2,
  Users,
  ExternalLink,
  Calendar,
  MapPin,
  Search,
} from 'lucide-react';
import { api } from '../services/api';
import { EventItem } from '../types';
import { formatEventDate } from '../utils/format';
import { useToast } from '../context/ToastContext';

export function ManageEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const list = await api.getEvents({ status: 'all' });
      setEvents(list);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleDelete = async (ev: EventItem) => {
    const ok = window.confirm(
      `Delete "${ev.title}"? This will permanently remove the event and its ${ev.registeredCount} registrations.`,
    );
    if (!ok) return;

    setDeletingId(ev.id);
    try {
      await api.deleteEvent(ev.id);
      setEvents((prev) => prev.filter((item) => item.id !== ev.id));
      showToast(`Deleted "${ev.title}"`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete event', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = events.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-purple-400">
            Event Management
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Manage Events</h1>
          <p className="mt-1 text-sm text-slate-400">
            Create, edit, publish, or remove events and inspect attendee rosters.
          </p>
        </div>

        <Link to="/organizer/events/new" className="btn-primary shrink-0">
          <PlusCircle className="h-4 w-4" />
          Create New Event
        </Link>
      </div>

      <div className="glass-card p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter events by title, category, or location..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-24 animate-pulse bg-slate-900/50" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <h3 className="text-lg font-bold text-white">No events found</h3>
          <p className="text-sm text-slate-400 mt-1">
            Create your first event to start collecting registrations.
          </p>
          <Link to="/organizer/events/new" className="btn-primary mt-5">
            <PlusCircle className="h-4 w-4" />
            Create Event
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ev) => (
            <div
              key={ev.id}
              className="glass-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-indigo-500/40 transition-colors"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      ev.status === 'published'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-200 border border-amber-500/30'
                    }`}
                  >
                    {ev.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                  <span className="rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 text-[11px] font-semibold">
                    {ev.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    {ev.registeredCount} / {ev.capacity} registered ({ev.checkedInCount} checked in)
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white truncate">{ev.title}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                    {formatEventDate(ev.date)} · {ev.time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-purple-400" />
                    {ev.venue}, {ev.location}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/events/${ev.id}`}
                  className="btn-secondary !py-2 !px-3 text-xs"
                  title="View public page"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View
                </Link>
                <Link
                  to={`/organizer/events/${ev.id}/attendees`}
                  className="btn-secondary !py-2 !px-3 text-xs"
                >
                  <Users className="h-3.5 w-3.5 text-cyan-400" />
                  Attendees ({ev.registeredCount})
                </Link>
                <Link
                  to={`/organizer/events/${ev.id}/edit`}
                  className="btn-secondary !py-2 !px-3 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5 text-indigo-400" />
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={deletingId === ev.id}
                  onClick={() => handleDelete(ev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingId === ev.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
