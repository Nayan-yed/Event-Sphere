import { EventQueryFilter, IEventRepository, IRegistrationRepository } from '../repositories/interfaces.js';
import { EventRecord, EventWithStats } from '../types/models.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateEventId } from '../utils/idGenerator.js';

export class EventService {
  constructor(
    private readonly eventRepo: IEventRepository,
    private readonly registrationRepo: IRegistrationRepository,
  ) {}

  private async attachStats(events: EventRecord[]): Promise<EventWithStats[]> {
    const allRegs = await this.registrationRepo.findAll();
    const countsByEvent = new Map<string, { registered: number; checkedIn: number }>();

    for (const reg of allRegs) {
      const current = countsByEvent.get(reg.eventId) ?? { registered: 0, checkedIn: 0 };
      current.registered += 1;
      if (reg.checkedIn) current.checkedIn += 1;
      countsByEvent.set(reg.eventId, current);
    }

    return events.map((ev) => {
      const counts = countsByEvent.get(ev.id) ?? { registered: 0, checkedIn: 0 };
      return {
        ...ev,
        registeredCount: counts.registered,
        checkedInCount: counts.checkedIn,
        availableSeats: Math.max(0, ev.capacity - counts.registered),
      };
    });
  }

  async listEvents(filter?: EventQueryFilter): Promise<EventWithStats[]> {
    const events = await this.eventRepo.findAll(filter);
    return this.attachStats(events);
  }

  async getEventById(id: string): Promise<EventWithStats> {
    const event = await this.eventRepo.findById(id);
    if (!event) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }
    const [enriched] = await this.attachStats([event]);
    return enriched;
  }

  async createEvent(
    input: Omit<EventRecord, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<EventWithStats> {
    const now = new Date().toISOString();
    const record: EventRecord = {
      ...input,
      id: generateEventId(),
      createdAt: now,
      updatedAt: now,
    };
    const created = await this.eventRepo.create(record);
    return {
      ...created,
      registeredCount: 0,
      checkedInCount: 0,
      availableSeats: created.capacity,
    };
  }

  async updateEvent(
    id: string,
    updates: Partial<Omit<EventRecord, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<EventWithStats> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }

    if (updates.capacity !== undefined) {
      const regs = await this.registrationRepo.findByEventId(id);
      if (updates.capacity < regs.length) {
        throw new AppError(
          400,
          `Capacity cannot be less than current registrations (${regs.length})`,
          'CAPACITY_BELOW_REGISTRATIONS',
        );
      }
    }

    const updated = await this.eventRepo.update(id, updates);
    if (!updated) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }
    const [enriched] = await this.attachStats([updated]);
    return enriched;
  }

  async deleteEvent(id: string): Promise<void> {
    const deleted = await this.eventRepo.delete(id);
    if (!deleted) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }
    await this.registrationRepo.deleteByEventId(id);
  }
}
