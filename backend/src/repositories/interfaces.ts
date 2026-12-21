import { EventRecord, RegistrationRecord } from '../types/models.js';

export interface EventQueryFilter {
  search?: string;
  category?: string;
  featured?: boolean;
  status?: 'published' | 'draft' | 'all';
}

export interface IEventRepository {
  findAll(filter?: EventQueryFilter): Promise<EventRecord[]>;
  findById(id: string): Promise<EventRecord | null>;
  create(event: EventRecord): Promise<EventRecord>;
  update(id: string, updates: Partial<EventRecord>): Promise<EventRecord | null>;
  delete(id: string): Promise<boolean>;
}

export interface IRegistrationRepository {
  findAll(): Promise<RegistrationRecord[]>;
  findById(id: string): Promise<RegistrationRecord | null>;
  findByEventId(eventId: string): Promise<RegistrationRecord[]>;
  findByEmail(email: string): Promise<RegistrationRecord[]>;
  findByEventAndEmail(eventId: string, email: string): Promise<RegistrationRecord | null>;
  create(registration: RegistrationRecord): Promise<RegistrationRecord>;
  markCheckedIn(id: string, checkedInAt: string): Promise<RegistrationRecord | null>;
  deleteByEventId(eventId: string): Promise<number>;
}

export interface StoredFileResult {
  url: string;
  key: string;
  provider: 'local' | 's3';
}

export interface IFileStorageAdapter {
  savePoster(params: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
  }): Promise<StoredFileResult>;
  deletePoster(key: string): Promise<void>;
}
