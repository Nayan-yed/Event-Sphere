import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, CalendarX2 } from 'lucide-react';
import { api } from '../services/api';
import { EVENT_CATEGORIES, EventItem } from '../types';
import { EventCard } from '../components/EventCard';

export function EventDiscoveryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (search.trim()) nextParams.set('search', search.trim());
    if (category !== 'All') nextParams.set('category', category);
    setSearchParams(nextParams, { replace: true });
  }, [search, category, setSearchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      api
        .getEvents({
          search: search.trim() || undefined,
          category: category !== 'All' ? category : undefined,
          status: 'published',
        })
        .then((data) => {
          if (active) setEvents(data);
        })
        .catch((err) => {
          if (active) setError(err instanceof Error ? err.message : 'Failed to fetch events');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Event Discovery
          </span>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-white">Explore Events</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Find hackathons, conferences, workshops, meetups, and community events happening next.
          </p>
        </div>

        <div className="text-sm text-slate-400">
          {loading ? 'Searching…' : `${events.length} ${events.length === 1 ? 'event' : 'events'} found`}
        </div>
      </div>

      {/* Search & Filter Panel */}
      <div className="glass-card p-5 mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event title, organizer, venue, or location..."
              className="input-field pl-10 pr-9"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {(search || category !== 'All') && (
            <button type="button" onClick={clearFilters} className="btn-secondary shrink-0">
              Reset Filters
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <SlidersHorizontal className="h-4 w-4 text-slate-500 shrink-0 mr-1" />
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              category === 'All'
                ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/25'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            All Categories
          </button>
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-card h-96 animate-pulse bg-slate-900/50" />
          ))}
        </div>
      ) : error ? (
        <div className="glass-card p-10 text-center border-rose-500/30">
          <p className="text-rose-300 font-semibold">{error}</p>
        </div>
      ) : events.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <CalendarX2 className="h-12 w-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No matching events found</h3>
          <p className="mt-1 text-sm text-slate-400">
            Try adjusting your search keywords or selecting another category.
          </p>
          <button type="button" onClick={clearFilters} className="btn-primary mt-5">
            Show All Events
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
