import { RegistrationRecord } from '../../types/models.js';
import { IRegistrationRepository } from '../interfaces.js';
import { LocalJsonStore } from './LocalJsonStore.js';

export class LocalRegistrationRepository implements IRegistrationRepository {
  constructor(private readonly store: LocalJsonStore) {}

  async findAll(): Promise<RegistrationRecord[]> {
    return [...this.store.getData().registrations].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  async findById(id: string): Promise<RegistrationRecord | null> {
    const normalized = id.trim().toUpperCase();
    return (
      this.store.getData().registrations.find((r) => r.id.toUpperCase() === normalized) ?? null
    );
  }

  async findByEventId(eventId: string): Promise<RegistrationRecord[]> {
    return this.store
      .getData()
      .registrations.filter((r) => r.eventId === eventId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findByEmail(email: string): Promise<RegistrationRecord[]> {
    const normalized = email.trim().toLowerCase();
    return this.store
      .getData()
      .registrations.filter((r) => r.attendeeEmail.toLowerCase() === normalized)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findByEventAndEmail(eventId: string, email: string): Promise<RegistrationRecord | null> {
    const normalized = email.trim().toLowerCase();
    return (
      this.store
        .getData()
        .registrations.find(
          (r) => r.eventId === eventId && r.attendeeEmail.toLowerCase() === normalized,
        ) ?? null
    );
  }

  async create(registration: RegistrationRecord): Promise<RegistrationRecord> {
    this.store.getData().registrations.push(registration);
    this.store.commit();
    return registration;
  }

  async markCheckedIn(id: string, checkedInAt: string): Promise<RegistrationRecord | null> {
    const normalized = id.trim().toUpperCase();
    const regs = this.store.getData().registrations;
    const idx = regs.findIndex((r) => r.id.toUpperCase() === normalized);
    if (idx === -1) return null;

    regs[idx] = {
      ...regs[idx],
      checkedIn: true,
      checkedInAt,
    };
    this.store.commit();
    return regs[idx];
  }

  async deleteByEventId(eventId: string): Promise<number> {
    const data = this.store.getData();
    const before = data.registrations.length;
    data.registrations = data.registrations.filter((r) => r.eventId !== eventId);
    const removed = before - data.registrations.length;
    if (removed > 0) {
      this.store.commit();
    }
    return removed;
  }
}
