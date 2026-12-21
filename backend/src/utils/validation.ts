import { z } from 'zod';
import { EVENT_CATEGORIES } from '../types/models.js';

export const createEventSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  category: z.enum(EVENT_CATEGORIES),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  time: z.string().trim().min(2, 'Time is required').max(30),
  venue: z.string().trim().min(2, 'Venue is required').max(200),
  location: z.string().trim().min(2, 'Location is required').max(140),
  organizerName: z.string().trim().min(2, 'Organizer name is required').max(120),
  organizerEmail: z.string().trim().email('Valid organizer email is required'),
  capacity: z.coerce.number().int().min(1, 'Capacity must be at least 1').max(100000),
  posterUrl: z.string().trim().optional().default(''),
  featured: z.coerce.boolean().optional().default(false),
  status: z.enum(['published', 'draft']).optional().default('published'),
  tags: z
    .union([
      z.array(z.string().trim().min(1).max(32)),
      z.string().transform((val) =>
        val
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      ),
    ])
    .optional()
    .default([]),
});

export const updateEventSchema = createEventSchema.partial();

export const registerAttendeeSchema = z.object({
  attendeeName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  attendeeEmail: z.string().trim().email('Please enter a valid email address'),
});

export const checkInSchema = z.object({
  registrationId: z.string().trim().min(4, 'Registration ID is required').max(64),
  eventId: z.string().trim().optional(),
});
