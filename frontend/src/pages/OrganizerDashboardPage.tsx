import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Users,
  UserCheck,
  TrendingUp,
  PlusCircle,
  QrCode,
  ArrowUpRight,
  RefreshCw,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '../services/api';
import { DashboardData } from '../types';
import { formatDateTime, formatEventDate } from '../utils/format';

const PIE_COLORS = ['#6366f1', '#a855f7', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

export function OrganizerDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const stats = await api.getOrganizerDashboard();
      setData(stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card h-32 animate-pulse bg-slate-900/50" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card h-80 animate-pulse bg-slate-900/50" />
          <div className="glass-card h-80 animate-pulse bg-slate-900/50" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="glass-card p-10">
          <p className="text-rose-300 font-semibold">{error || 'Unable to load dashboard'}</p>
          <button type="button" onClick={loadDashboard} className="btn-primary mt-5">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Events',
      value: data.totalEvents,
      sub: `${data.publishedEvents} published`,
      icon: Calendar,
      accent: 'from-indigo-500/20 to-indigo-500/5 text-indigo-300 border-indigo-500/25',
    },
    {
      label: 'Total Registrations',
      value: data.totalRegistrations,
      sub: 'Confirmed tickets',
      icon: Users,
      accent: 'from-purple-500/20 to-purple-500/5 text-purple-300 border-purple-500/25',
    },
    {
      label: 'Checked-In Attendees',
      value: data.totalCheckedIn,
      sub: 'Verified at venue',
      icon: UserCheck,
      accent: 'from-emerald-500/20 to-emerald-500/5 text-emerald-300 border-emerald-500/25',
    },
    {
      label: 'Check-In Rate',
      value: `${data.checkInRate}%`,
      sub: 'Live attendance ratio',
      icon: TrendingUp,
      accent: 'from-cyan-500/20 to-cyan-500/5 text-cyan-300 border-cyan-500/25',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-purple-400">
            Organizer Workspace
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white">Event Analytics Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time registrations, attendance check-ins, and event performance metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            className="btn-secondary !py-2 text-xs"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link to="/organizer/checkin" className="btn-secondary !py-2 text-xs">
            <QrCode className="h-4 w-4 text-cyan-400" />
            QR Check-in
          </Link>
          <Link to="/organizer/events/new" className="btn-primary !py-2 text-xs">
            <PlusCircle className="h-4 w-4" />
            Create Event
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`glass-card p-5 bg-gradient-to-br ${card.accent} border`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {card.label}
                </span>
                <Icon className="h-5 w-5 opacity-90" />
              </div>
              <div className="mt-3 text-3xl font-extrabold text-white">{card.value}</div>
              <div className="mt-1 text-xs text-slate-400">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-white">Registrations vs. Check-Ins</h2>
              <p className="text-xs text-slate-400">Attendance breakdown per event</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
                Registered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                Checked In
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            {data.registrationsByEvent.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No event data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.registrationsByEvent} margin={{ top: 5, right: 12, left: -16, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="eventTitle"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={{ stroke: '#1e293b' }}
                    tickLine={false}
                    angle={-15}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Bar dataKey="registered" name="Registered" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="checkedIn" name="Checked In" fill="#34d399" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-bold text-white">Registrations by Category</h2>
          <p className="text-xs text-slate-400 mb-4">Distribution across event types</p>

          <div className="h-56 w-full">
            {data.registrationsByCategory.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No registrations yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.registrationsByCategory}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {data.registrationsByCategory.map((entry, idx) => (
                      <Cell key={entry.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="mt-2 space-y-2">
            {data.registrationsByCategory.map((item, idx) => (
              <div key={item.category} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {item.category}
                </span>
                <span className="font-semibold text-white">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Events & Recent Registrations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-white">Upcoming Events</h2>
            <Link
              to="/organizer/events"
              className="text-xs font-semibold text-indigo-300 hover:text-white inline-flex items-center gap-1"
            >
              Manage all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {data.upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-white truncate">{ev.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {formatEventDate(ev.date)} · {ev.registeredCount}/{ev.capacity} registered ·{' '}
                    <span className="text-emerald-300">{ev.checkedInCount} checked in</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/organizer/events/${ev.id}/attendees`}
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    Attendees
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-white">Recent Registrations</h2>
            <span className="text-xs text-slate-400">Latest 10 tickets</span>
          </div>

          {data.recentRegistrations.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No registrations yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentRegistrations.map((reg) => (
                <div
                  key={reg.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-white truncate">
                        {reg.attendeeName}
                      </span>
                      <Link
                        to={`/tickets/${reg.id}`}
                        className="font-mono text-[11px] text-indigo-300 hover:underline"
                      >
                        {reg.id}
                      </Link>
                    </div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">
                      {reg.eventTitle} · {formatDateTime(reg.createdAt)}
                    </div>
                  </div>

                  {reg.checkedIn ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 shrink-0">
                      <CheckCircle2 className="h-3 w-3" />
                      Checked In
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 border border-slate-700 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 shrink-0">
                      <Clock className="h-3 w-3" />
                      Registered
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
