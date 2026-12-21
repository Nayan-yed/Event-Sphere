import fs from 'fs';
import path from 'path';
import { EventRecord, RegistrationRecord } from '../../types/models.js';
import { SEED_EVENTS, SEED_REGISTRATIONS } from './seedData.js';

export interface LocalDatabaseSchema {
  events: EventRecord[];
  registrations: RegistrationRecord[];
}

export class LocalJsonStore {
  private readonly filePath: string;
  private data: LocalDatabaseSchema;

  constructor(filePath: string) {
    this.filePath = filePath;
    this.data = this.loadOrInitialize();
  }

  private loadOrInitialize(): LocalDatabaseSchema {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (!fs.existsSync(this.filePath)) {
      const initial: LocalDatabaseSchema = {
        events: structuredClone(SEED_EVENTS),
        registrations: structuredClone(SEED_REGISTRATIONS),
      };
      this.writeAtomically(initial);
      return initial;
    }

    try {
      const raw = fs.readFileSync(this.filePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<LocalDatabaseSchema>;
      return {
        events: Array.isArray(parsed.events) ? parsed.events : [],
        registrations: Array.isArray(parsed.registrations) ? parsed.registrations : [],
      };
    } catch {
      const fallback: LocalDatabaseSchema = {
        events: structuredClone(SEED_EVENTS),
        registrations: structuredClone(SEED_REGISTRATIONS),
      };
      this.writeAtomically(fallback);
      return fallback;
    }
  }

  private writeAtomically(data: LocalDatabaseSchema): void {
    const tmpPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpPath, this.filePath);
  }

  public getData(): LocalDatabaseSchema {
    return this.data;
  }

  public commit(): void {
    this.writeAtomically(this.data);
  }
}
