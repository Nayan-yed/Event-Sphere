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

export type UserRole = 'attendee' | 'organizer';

export interface DemoUser {
  role: UserRole;
  name: string;
  email: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  date: string;
  time: string;
  venue: string;
  location: string;
  organizerName: string;
  organizerEmail: string;
  capacity: number;
  posterUrl: string;
  featured: boolean;
  status: EventStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  registeredCount: number;
  checkedInCount: number;
  availableSeats: number;
}

export interface RegistrationItem {
  id: string;
  eventId: string;
  attendeeName: string;
  attendeeEmail: string;
  checkedIn: boolean;
  checkedInAt: string | null;
  createdAt: string;
  event?: EventItem | null;
}

export interface DashboardData {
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
  upcomingEvents: EventItem[];
  recentRegistrations: Array<
    RegistrationItem & {
      eventTitle: string;
      eventDate: string;
    }
  >;
}

export interface CheckInResponse {
  status: 'checked_in' | 'already_checked_in' | 'invalid';
  message: string;
  registration?: RegistrationItem;
}

export interface EventFormPayload {
  title: string;
  description: string;
  category: EventCategory;
  date: string;
  time: string;
  venue: string;
  location: string;
  organizerName: string;
  organizerEmail: string;
  capacity: number;
  posterUrl: string;
  featured: boolean;
  status: EventStatus;
  tags: string[];
}
