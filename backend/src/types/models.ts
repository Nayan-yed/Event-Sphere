export const EVENT_CATEGORIES = [
  'Hackathon',
  'Technical Conference',
  'Workshop',
  'Developer Meetup',
  'Educational',
  'Corporate',
  'Community Gathering',
  'Personal Celebration',
  'Nonprofit',
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export type EventStatus = 'published' | 'draft';

export interface EventRecord {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  date: string; // ISO date string YYYY-MM-DD
  time: string; // e.g. "09:00 AM" or "18:30"
  venue: string;
  location: string; // City / Online
  organizerName: string;
  organizerEmail: string;
  capacity: number;
  posterUrl: string;
  featured: boolean;
  status: EventStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface EventWithStats extends EventRecord {
  registeredCount: number;
  checkedInCount: number;
  availableSeats: number;
}

export interface RegistrationRecord {
  id: string; // Unique registration ID used in QR code (e.g. EVT-7K9M-4X2P)
  eventId: string;
  attendeeName: string;
  attendeeEmail: string;
  checkedIn: boolean;
  checkedInAt: string | null;
  createdAt: string;
}

export interface RegistrationWithEvent extends RegistrationRecord {
  event: EventRecord | null;
}

export interface DashboardStats {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  totalCheckedIn: number;
  checkInRate: number;
  registrationsByEvent: Array<{
    eventId: string;
    eventTitle: string;
    registered: number;
    checkedIn: number;
    capacity: number;
  }>;
  registrationsByCategory: Array<{
    category: string;
    count: number;
  }>;
  upcomingEvents: EventWithStats[];
  recentRegistrations: Array<
    RegistrationRecord & {
      eventTitle: string;
      eventDate: string;
    }
  >;
}

export interface CheckInResult {
  status: 'checked_in' | 'already_checked_in' | 'invalid';
  message: string;
  registration?: RegistrationWithEvent;
}
