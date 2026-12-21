import { EventRecord } from '../../types/models.js';
import { EventQueryFilter, IEventRepository } from '../interfaces.js';
import { LocalJsonStore } from './LocalJsonStore.js';

export class LocalEventRepository implements IEventRepository {
  constructor(private readonly store: LocalJsonStore) {}

  async findAll(filter?: EventQueryFilter): Promise<EventRecord[]> {
    let items = [...this.store.getData().events];

    if (filter?.status && filter.status !== 'all') {
      items = items.filter((e) => e.status === filter.status);
    }

    if (filter?.category && filter.category !== 'All') {
      const cat = filter.category.toLowerCase();
      items = items.filter((e) => e.category.toLowerCase() === cat);
    }

    if (filter?.featured !== undefined) {
      items = items.filter((e) => e.featured === filter.featured);
    }

    if (filter?.search && filter.search.trim().length > 0) {
      const q = filter.search.trim().toLowerCase();
      items = items.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.organizerName.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q),
      );
    }

    items.sort((a, b) => a.date.localeCompare(b.date));
    return items;
  }

  async findById(id: string): Promise<EventRecord | null> {
    return this.store.getData().events.find((e) => e.id === id) ?? null;
  }

  async create(event: EventRecord): Promise<EventRecord> {
    this.store.getData().events.push(event);
    this.store.commit();
    return event;
  }

  async update(id: string, updates: Partial<EventRecord>): Promise<EventRecord | null> {
    const events = this.store.getData().events;
    const idx = events.findIndex((e) => e.id === id);
    if (idx === -1) return null;

    const updated: EventRecord = {
      ...events[idx],
      ...updates,
      id: events[idx].id,
      updatedAt: new Date().toISOString(),
    };
    events[idx] = updated;
    this.store.commit();
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const data = this.store.getData();
    const initialLen = data.events.length;
    data.events = data.events.filter((e) => e.id !== id);
    if (data.events.length === initialLen) return false;
    this.store.commit();
    return true;
  }
}
