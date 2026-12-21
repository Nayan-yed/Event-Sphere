import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  QrCode,
  Search,
  Ticket,
  UserCheck,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import { EventItem, RegistrationItem } from '../types';
import { formatDateTime, formatEventDate } from '../utils/format';
import { useToast } from '../context/ToastContext';

export function EventAttendeesPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [attendees, setAttendees] = useState<RegistrationItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [checkingInId, setCheckingInId] = useState<string | null>(null);

  const loadAttendees = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.getEventAttendees(id);
      setEvent(data.event);
      setAttendees(data.attendees);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load attendees', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendees();
  }, [id]);

  const handleQuickCheckIn = async (registrationId: string) => {
    setCheckingInId(registrationId);
    try {
      const res = await api.checkInTicket({ registrationId, eventId: id });
      if (res.status === 'checked_in') {
        showToast(res.message, 'success');
        await loadAttendees();
      } else {
        showToast(res.message, 'warning');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Check-in failed', 'error');
    } finally {
      setCheckingInId(null);
    }
  };

  const filtered = attendees.filter(
    (a) =>
      a.attendeeName.toLowerCase().includes(search.toLowerCase()) ||
      a.attendeeEmail.toLowerCase().includes(search.toLowerCase()) ||
      a.id.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading && !event) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="glass-card h-80 animate-pulse bg-slate-900/50" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <Link
        to="/organizer/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Events
      </Link>

      {event && (
        <div className="glass-card p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Attendee Roster
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{event.title}</h1>
            <p className="text-xs text-slate-400 mt-1">
              {formatEventDate(event.date)} · {event.venue}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2 text-center">
              <div className="text-lg font-extrabold text-white">{event.registeredCount}</div>
              <div className="text-[11px] text-slate-400">Registered</div>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-2 text-center">
              <div className="text-lg font-extrabold text-emerald-300">{event.checkedInCount}</div>
              <div className="text-[11px] text-emerald-200/80">Checked In</div>
            </div>
            <Link to={`/organizer/checkin?eventId=${event.id}`} className="btn-primary">
              <QrCode className="h-4 w-4" />
              Open Scanner
            </Link>
          </div>
        </div>
      )}

      <div className="glass-card p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search attendees by name, email, or Registration ID..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Users className="h-12 w-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No attendees found</h3>
          <p className="text-sm text-slate-400 mt-1">
            Attendees who register for this event will appear here in real time.
          </p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Attendee</th>
                  <th className="px-5 py-3.5">Ticket ID</th>
                  <th className="px-5 py-3.5">Registered</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white">{att.attendeeName}</div>
                      <div className="text-xs text-slate-400">{att.attendeeEmail}</div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-indigo-300">{att.id}</td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {formatDateTime(att.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      {att.checkedIn ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Checked In · {formatDateTime(att.checkedInAt)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300">
                          <Clock className="h-3.5 w-3.5" />
                          Not Checked In
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/tickets/${att.id}`}
                          className="btn-secondary !py-1.5 !px-3 text-xs"
                        >
                          <Ticket className="h-3.5 w-3.5" />
                          Ticket
                        </Link>
                        {!att.checkedIn && (
                          <button
                            type="button"
                            disabled={checkingInId === att.id}
                            onClick={() => handleQuickCheckIn(att.id)}
                            className="btn-primary !py-1.5 !px-3 text-xs"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            {checkingInId === att.id ? 'Checking...' : 'Check In'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
