import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowUpRight, Star } from 'lucide-react';
import { EventItem } from '../types';
import { formatEventDate } from '../utils/format';
import { EventPoster } from './EventPoster';

interface EventCardProps {
  event: EventItem;
}

export function EventCard({ event }: EventCardProps) {
  const isSoldOut = event.availableSeats <= 0;
  const fillPercent = Math.min(100, Math.round((event.registeredCount / Math.max(1, event.capacity)) * 100));

  return (
    <Link
      to={`/events/${event.id}`}
      className="group glass-card overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-indigo-500/15"
    >
      <div className="relative h-48 overflow-hidden bg-slate-900">
        <EventPoster
          src={event.posterUrl}
          alt={event.title}
          category={event.category}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-950/80 border border-white/15 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-md">
            {event.category}
          </span>
          {event.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-md">
              <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
              Featured
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-200/90 truncate">
            By {event.organizerName}
          </span>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isSoldOut
                ? 'bg-rose-500/25 text-rose-200 border border-rose-500/40'
                : 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
            }`}
          >
            {isSoldOut ? 'Sold Out' : `${event.availableSeats} seats left`}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-2">
          {event.title}
        </h3>

        <p className="mt-2 text-sm text-slate-400 line-clamp-2 flex-1">{event.description}</p>

        <div className="mt-4 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>
              {formatEventDate(event.date)} · {event.time}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-purple-400 shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-indigo-400" />
                {event.registeredCount} / {event.capacity}
              </span>
              <span>{fillPercent}% full</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 group-hover:text-white shrink-0">
            Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
