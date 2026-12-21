import {
  CheckInResponse,
  DashboardData,
  EventFormPayload,
  EventItem,
  RegistrationItem,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const ORGANIZER_KEY_STORAGE = 'eventsphere_organizer_key';

export const ORGANIZER_UNAUTHORIZED_EVENT = 'eventsphere:organizer-unauthorized';
export const ORGANIZER_KEY_UPDATED_EVENT = 'eventsphere:organizer-key-updated';

export function getOrganizerKey(): string {
  try {
    return sessionStorage.getItem(ORGANIZER_KEY_STORAGE)?.trim() || '';
  } catch {
    return '';
  }
}

export function setOrganizerKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      sessionStorage.setItem(ORGANIZER_KEY_STORAGE, trimmed);
    } else {
      sessionStorage.removeItem(ORGANIZER_KEY_STORAGE);
    }
    window.dispatchEvent(new CustomEvent(ORGANIZER_KEY_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function clearOrganizerKey(): void {
  try {
    sessionStorage.removeItem(ORGANIZER_KEY_STORAGE);
  } catch {
    // Ignore storage errors
  }
}

function buildHeaders(init?: RequestInit): HeadersInit {
  const organizerKey = getOrganizerKey();
  return {
    ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(organizerKey ? { 'x-organizer-key': organizerKey } : {}),
    ...(init?.headers || {}),
  };
}

function handleUnauthorizedResponse(status: number): void {
  if (status === 401) {
    clearOrganizerKey();
    window.dispatchEvent(new CustomEvent(ORGANIZER_UNAUTHORIZED_EVENT));
  }
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
    public readonly details?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: buildHeaders(init),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    handleUnauthorizedResponse(response.status);
    const message =
      data?.details?.[0]?.message || data?.error || data?.message || `Request failed (${response.status})`;
    throw new ApiError(response.status, message, data?.code, data?.details);
  }

  return data as T;
}

export const api = {
  async getEvents(params?: {
    search?: string;
    category?: string;
    featured?: boolean;
    status?: 'published' | 'draft' | 'all';
  }): Promise<EventItem[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.category && params.category !== 'All') query.set('category', params.category);
    if (params?.featured !== undefined) query.set('featured', String(params.featured));
    if (params?.status) query.set('status', params.status);

    const qs = query.toString();
    const res = await request<{ events: EventItem[] }>(`/events${qs ? `?${qs}` : ''}`);
    return res.events;
  },

  async getEvent(id: string): Promise<EventItem> {
    const res = await request<{ event: EventItem }>(`/events/${encodeURIComponent(id)}`);
    return res.event;
  },

  async createEvent(payload: EventFormPayload): Promise<EventItem> {
    const res = await request<{ event: EventItem }>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.event;
  },

  async updateEvent(id: string, payload: Partial<EventFormPayload>): Promise<EventItem> {
    const res = await request<{ event: EventItem }>(`/events/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.event;
  },

  async deleteEvent(id: string): Promise<void> {
    await request<{ success: boolean }>(`/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async uploadPoster(file: File): Promise<{ url: string; key: string; provider: string }> {
    const formData = new FormData();
    formData.append('poster', file);
    return request<{ url: string; key: string; provider: string }>('/uploads/poster', {
      method: 'POST',
      body: formData,
    });
  },

  async registerForEvent(
    eventId: string,
    payload: { attendeeName: string; attendeeEmail: string },
  ): Promise<RegistrationItem> {
    const res = await request<{ registration: RegistrationItem }>(
      `/events/${encodeURIComponent(eventId)}/register`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
    return res.registration;
  },

  async getRegistration(id: string): Promise<RegistrationItem> {
    const res = await request<{ registration: RegistrationItem }>(
      `/registrations/${encodeURIComponent(id)}`,
    );
    return res.registration;
  },

  async getRegistrationsByEmail(email: string): Promise<RegistrationItem[]> {
    const res = await request<{ registrations: RegistrationItem[] }>(
      `/registrations?email=${encodeURIComponent(email)}`,
    );
    return res.registrations;
  },

  async getOrganizerDashboard(): Promise<DashboardData> {
    return request<DashboardData>('/organizer/dashboard');
  },

  async getEventAttendees(
    eventId: string,
  ): Promise<{ event: EventItem; attendees: RegistrationItem[] }> {
    return request<{ event: EventItem; attendees: RegistrationItem[] }>(
      `/organizer/events/${encodeURIComponent(eventId)}/attendees`,
    );
  },

  async checkInTicket(payload: {
    registrationId: string;
    eventId?: string;
  }): Promise<CheckInResponse> {
    const response = await fetch(`${API_BASE}/checkin`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      handleUnauthorizedResponse(401);
      throw new ApiError(
        401,
        data?.error || 'Organizer authorization required. Please enter the organizer key.',
        data?.code || 'UNAUTHORIZED',
      );
    }
    if (data && typeof data.status === 'string') {
      return data as CheckInResponse;
    }
    throw new ApiError(
      response.status,
      data?.details?.[0]?.message || data?.error || 'Check-in request failed',
    );
  },
};
