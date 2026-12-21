import { IEventRepository, IRegistrationRepository } from '../repositories/interfaces.js';
import { RegistrationRecord, RegistrationWithEvent } from '../types/models.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateRegistrationId } from '../utils/idGenerator.js';

export class RegistrationService {
  constructor(
    private readonly eventRepo: IEventRepository,
    private readonly registrationRepo: IRegistrationRepository,
  ) {}

  async registerForEvent(
    eventId: string,
    input: { attendeeName: string; attendeeEmail: string },
  ): Promise<RegistrationWithEvent> {
    const event = await this.eventRepo.findById(eventId);
    if (!event) {
      throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
    }

    if (event.status !== 'published') {
      throw new AppError(400, 'Registration is not open for unpublished events', 'EVENT_NOT_PUBLISHED');
    }

    const normalizedEmail = input.attendeeEmail.trim().toLowerCase();

    const duplicate = await this.registrationRepo.findByEventAndEmail(eventId, normalizedEmail);
    if (duplicate) {
      throw new AppError(
        409,
        `This email is already registered for "${event.title}". Registration ID: ${duplicate.id}`,
        'DUPLICATE_REGISTRATION',
      );
    }

    const existingRegs = await this.registrationRepo.findByEventId(eventId);
    if (existingRegs.length >= event.capacity) {
      throw new AppError(
        409,
        'This event has reached full capacity. No seats are available.',
        'EVENT_FULL',
      );
    }

    let regId = generateRegistrationId();
    while (await this.registrationRepo.findById(regId)) {
      regId = generateRegistrationId();
    }

    const record: RegistrationRecord = {
      id: regId,
      eventId: event.id,
      attendeeName: input.attendeeName.trim(),
      attendeeEmail: normalizedEmail,
      checkedIn: false,
      checkedInAt: null,
      createdAt: new Date().toISOString(),
    };

    const created = await this.registrationRepo.create(record);
    return {
      ...created,
      event,
    };
  }

  async getRegistrationById(id: string): Promise<RegistrationWithEvent> {
    const registration = await this.registrationRepo.findById(id);
    if (!registration) {
      throw new AppError(404, 'Registration ticket not found', 'REGISTRATION_NOT_FOUND');
    }

    const event = await this.eventRepo.findById(registration.eventId);
    return {
      ...registration,
      event,
    };
  }

  async getRegistrationsByEmail(email: string): Promise<RegistrationWithEvent[]> {
    const regs = await this.registrationRepo.findByEmail(email);
    const events = await this.eventRepo.findAll({ status: 'all' });
    const eventMap = new Map(events.map((e) => [e.id, e]));

    return regs.map((reg) => ({
      ...reg,
      event: eventMap.get(reg.eventId) ?? null,
    }));
  }
}
