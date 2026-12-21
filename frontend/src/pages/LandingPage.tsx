import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  ArrowRight,
  CalendarCheck,
  QrCode,
  BarChart3,
  Cpu,
  GraduationCap,
  Briefcase,
  Users,
  HeartHandshake,
  Code2,
  PartyPopper,
  Wrench,
  Terminal,
} from 'lucide-react';
import { api } from '../services/api';
import { EVENT_CATEGORIES, EventCategory, EventItem } from '../types';
import { EventCard } from '../components/EventCard';

const CATEGORY_ICONS: Record<EventCategory, React.ComponentType<{ className?: string }>> = {
  Hackathon: Terminal,
  'Technical Conference': Cpu,
  Workshop: Wrench,
  'Developer Meetup': Code2,
  Educational: GraduationCap,
  Corporate: Briefcase,
  'Community Gathering': Users,
  'Personal Celebration': PartyPopper,
  Nonprofit: HeartHandshake,
};

export function LandingPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getEvents({ status: 'published' })
      .then((data) => {
        if (active) setEvents(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load events');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/events?search=${encodeURIComponent(q)}` : '/events');
  };

  const featuredEvents = events.filter((e) => e.featured).slice(0, 3);
  const upcomingEvents = events.slice(0, 6);
  const totalSeats = events.reduce((acc, e) => acc + e.capacity, 0);
  const totalRegistrations = events.reduce((acc, e) => acc + e.registeredCount, 0);

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-indigo-600/20 blur-[120px]" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            WeMakeDevs Winter Hacks 2026 · Universal Event Platform
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
            One Platform.{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-300 bg-clip-text text-transparent">
              Every Event.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
            Publish events, manage registrations, generate instant QR digital tickets, and track
            live attendance — from global hackathons and tech conferences to workshops and
            community gatherings.
          </p>

          {/* Hero Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto mt-9 max-w-2xl flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-slate-900/85 border border-slate-800 shadow-2xl shadow-indigo-950/50 backdrop-blur-xl"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hackathons, conferences, workshops, or cities..."
                className="w-full bg-transparent py-3 pl-11 pr-4 text-sm text-white placeholder-slate-400 focus:outline-none"
              />
            </div>
            <button type="submit" className="btn-primary !py-3 !px-6 shrink-0">
              Explore Events
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Live Metrics */}
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-4 rounded-2xl border border-slate-800/70 bg-slate-900/40 p-4 backdrop-blur-md">
            <div>
              <div className="text-2xl font-extrabold text-white">{events.length}</div>
              <div className="text-xs text-slate-400">Live Events</div>
            </div>
            <div className="border-x border-slate-800/80">
              <div className="text-2xl font-extrabold text-indigo-300">{totalRegistrations}</div>
              <div className="text-xs text-slate-400">Active Tickets</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-purple-300">{totalSeats}</div>
              <div className="text-xs text-slate-400">Total Capacity</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Spotlight
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">Featured Events</h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 hover:text-white transition-colors"
          >
            View all events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card h-96 animate-pulse bg-slate-900/60" />
            ))}
          </div>
        ) : error ? (
          <div className="glass-card p-8 text-center border-rose-500/30">
            <p className="text-rose-300 font-medium">{error}</p>
            <p className="text-xs text-slate-400 mt-2">
              Make sure the EventSphere backend API is running on port 4000.
            </p>
          </div>
        ) : featuredEvents.length === 0 ? (
          <div className="glass-card p-8 text-center text-slate-400">
            No featured events yet. Create one from the Organizer dashboard!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </section>

      {/* Event Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-purple-400">
            Universal Coverage
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
            Built for Every Kind of Gathering
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Browse events by category or host your own across 9 supported event formats.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {EVENT_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category];
            const count = events.filter((e) => e.category === category).length;
            return (
              <Link
                key={category}
                to={`/events?category=${encodeURIComponent(category)}`}
                className="group glass-card p-4 flex flex-col items-start gap-3 transition-all hover:border-indigo-500/50 hover:-translate-y-0.5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 group-hover:bg-indigo-500/25 group-hover:text-white transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                    {category}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {count} {count === 1 ? 'event' : 'events'}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Schedule
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">Upcoming Events</h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 hover:text-white transition-colors"
          >
            Browse full catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {!loading && upcomingEvents.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass-card p-8 sm:p-12 border-indigo-500/20 relative overflow-hidden">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl" />

          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Complete Event Lifecycle
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
              How EventSphere Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 mb-4">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">1. Publish & Promote</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Organizers create rich event pages with custom posters, capacity limits, venues,
                and real-time seat availability in under a minute.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300 mb-4">
                <QrCode className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">2. Register & Get QR Tickets</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Attendees register in seconds with duplicate and overbooking protection, receiving
                an instant digital QR ticket backed by a unique registration ID.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 mb-4">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">3. Scan Check-in & Analyze</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Validate QR passes at the door via live camera or manual ID fallback, prevent
                duplicate entry, and monitor attendance in real time.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/organizer/events/new" className="btn-primary">
              Host Your First Event
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/organizer" className="btn-secondary">
              Open Organizer Dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
