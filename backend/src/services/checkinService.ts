import { IEventRepository, IRegistrationRepository } from '../repositories/interfaces.js';
import { CheckInResult } from '../types/models.js';

export class CheckInService {
  constructor(
    private readonly eventRepo: IEventRepository,
    private readonly registrationRepo: IRegistrationRepository,
  ) {}

  async checkInTicket(input: {
    registrationId: string;
    eventId?: string;
  }): Promise<CheckInResult> {
    const cleanId = input.registrationId.trim().toUpperCase();
    const registration = await this.registrationRepo.findById(cleanId);

    if (!registration) {
      return {
        status: 'invalid',
        message: `Ticket "${cleanId}" was not found. Please verify the QR code or Registration ID.`,
      };
    }

    if (input.eventId && input.eventId !== 'all' && registration.eventId !== input.eventId) {
      const actualEvent = await this.eventRepo.findById(registration.eventId);
      return {
        status: 'invalid',
        message: `Ticket belongs to "${actualEvent?.title ?? registration.eventId}", not the selected event.`,
        registration: {
          ...registration,
          event: actualEvent,
        },
      };
    }

    const event = await this.eventRepo.findById(registration.eventId);

    if (registration.checkedIn) {
      return {
        status: 'already_checked_in',
        message: `${registration.attendeeName} was already checked in at ${
          registration.checkedInAt
            ? new Date(registration.checkedInAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'an earlier time'
        }.`,
        registration: {
          ...registration,
          event,
        },
      };
    }

    const updated = await this.registrationRepo.markCheckedIn(
      registration.id,
      new Date().toISOString(),
    );

    return {
      status: 'checked_in',
      message: `Check-in confirmed for ${registration.attendeeName}!`,
      registration: {
        ...(updated ?? registration),
        event,
      },
    };
  }
}
