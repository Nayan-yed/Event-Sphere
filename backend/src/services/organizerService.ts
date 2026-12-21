import { IEventRepository, IRegistrationRepository } from '../repositories/interfaces.js';
import { DashboardStats, EventWithStats, RegistrationRecord } from '../types/models.js';
import { AppError } from '../middleware/errorHandler.js';

export class OrganizerService {
  constructor(
    private readonly eventRepo: IEventRepository,
    private readonly registrationRepo: IRegistrationRepository,
  ) {}

  async getDashboardStats(): Promise<DashboardStats> {
    const [events, registrations] = await Promise.all([
      this.eventRepo.findAll({ status: 'all' }),
      this.registrationRepo.findAll(),
    ]);

    const eventMap = new Map(events.map((e) => [e.id, e]));
    const regStatsByEvent = new Map<string, { registered: number; checkedIn: number }>();
    const regCountByCategory = new Map<string, number>();

    let totalCheckedIn = 0;

    for (const reg of registrations) {
      if (reg.checkedIn) totalCheckedIn += 1;
      const stats = regStatsByEvent.get(reg.eventId) ?? { registered: 0, checkedIn: 0 };
      stats.registered += 1;
      if (reg.checkedIn) stats.checkedIn += 1;
      regStatsByEvent.set(reg.eventId, stats);

      const ev = eventMap.get(reg.eventId);
      if (ev) {
        regCountByCategory.set(ev.category, (regCountByCategory.get(ev.category) ?? 0) + 1);
      }
    }

    const totalRegistrations = registrations.length;
    const checkInRate =
      totalRegistrations > 0 ? Math.round((totalCheckedIn / totalRegistrations) * 100) : 0;

    const eventsWithStats: EventWithStats[] = events.map((ev) => {
      const s = regStatsByEvent.get(ev.id) ?? { registered: 0, checkedIn: 0 };
      return {
        ...ev,
        registeredCount: s.registered,
        checkedInCount: s.checkedIn,
        availableSeats: Math.max(0, ev.capacity - s.registered),
      };
    });

    const registrationsByEvent = eventsWithStats.slice(0, 8).map((ev) => ({
      eventId: ev.id,
      eventTitle: ev.title.length > 22 ? `${ev.title.slice(0, 20)}…` : ev.title,
      registered: ev.registeredCount,
      checkedIn: ev.checkedInCount,
      capacity: ev.capacity,
    }));

    const registrationsByCategory = Array.from(regCountByCategory.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    const recentRegistrations = registrations.slice(0, 10).map((reg) => {
      const ev = eventMap.get(reg.eventId);
      return {
        ...reg,
        eventTitle: ev?.title ?? 'Deleted Event',
        eventDate: ev?.date ?? '',
      };
    });

    return {
      totalEvents: events.length,
      publishedEvents: events.filter((e) => e.status === 'published').length,
      totalRegistrations,
      totalCheckedIn,
      checkInRate,
      registrationsByEvent,
      registrationsByCategory,
      upcomingEvents: eventsWithStats.slice(0, 6),
      recentRegistrations,
    };
  }

  async getEventAttendees(eventId: string): Promise<{
    event: EventWithStats;
    attendees: RegistrationRecord[];
  }> {
    const event = await this.eventRepo.findById(eventId);
    if (!event) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }

    const attendees = await this.registrationRepo.findByEventId(eventId);
    const checkedInCount = attendees.filter((a) => a.checkedIn).length;

    return {
      event: {
        ...event,
        registeredCount: attendees.length,
        checkedInCount,
        availableSeats: Math.max(0, event.capacity - attendees.length),
      },
      attendees,
    };
  }
}
