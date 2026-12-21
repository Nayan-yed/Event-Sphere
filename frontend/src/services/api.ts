import {
  CheckInResponse,
  DashboardData,
  EventFormPayload,
  EventItem,
  RegistrationItem,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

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
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (data && typeof data.status === 'string') {
      return data as CheckInResponse;
    }
    throw new ApiError(
      response.status,
      data?.details?.[0]?.message || data?.error || 'Check-in request failed',
    );
  },
};
