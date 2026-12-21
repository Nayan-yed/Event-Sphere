import { NextFunction, Request, Response } from 'express';
import { EventService } from '../services/eventService.js';
import { IFileStorageAdapter } from '../repositories/interfaces.js';
import { createEventSchema, updateEventSchema } from '../utils/validation.js';
import { isValidOrganizerRequest } from '../middleware/requireOrganizer.js';
import { AppError } from '../middleware/errorHandler.js';

export class EventController {
  constructor(
    private readonly eventService: EventService,
    private readonly fileStorage: IFileStorageAdapter,
  ) {}

  listEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const featured =
        req.query.featured === 'true'
          ? true
          : req.query.featured === 'false'
            ? false
            : undefined;
      const statusParam = typeof req.query.status === 'string' ? req.query.status : 'published';
      const status =
        statusParam === 'all' || statusParam === 'draft' || statusParam === 'published'
          ? statusParam
          : 'published';

      if ((status === 'all' || status === 'draft') && !isValidOrganizerRequest(req)) {
        throw new AppError(
          401,
          'Organizer authorization required to view draft or all events.',
          'UNAUTHORIZED',
        );
      }

      const events = await this.eventService.listEvents({
        search,
        category,
        featured,
        status,
      });

      res.json({ events });
    } catch (err) {
      next(err);
    }
  };

  getEventById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await this.eventService.getEventById(String(req.params.id));
      if (event.status !== 'published' && !isValidOrganizerRequest(req)) {
        throw new AppError(404, 'Event not found', 'EVENT_NOT_FOUND');
      }
      res.json({ event });
    } catch (err) {
      next(err);
    }
  };

  createEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = createEventSchema.parse(req.body);
      let posterUrl = parsed.posterUrl || '';

      if (req.file) {
        const stored = await this.fileStorage.savePoster({
          buffer: req.file.buffer,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
        });
        posterUrl = stored.url;
      }

      const event = await this.eventService.createEvent({
        ...parsed,
        posterUrl,
      });

      res.status(201).json({ event });
    } catch (err) {
      next(err);
    }
  };

  updateEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = updateEventSchema.parse(req.body);
      const updates: Record<string, unknown> = { ...parsed };

      if (req.file) {
        const stored = await this.fileStorage.savePoster({
          buffer: req.file.buffer,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
        });
        updates.posterUrl = stored.url;
      }

      const event = await this.eventService.updateEvent(String(req.params.id), updates);
      res.json({ event });
    } catch (err) {
      next(err);
    }
  };

  deleteEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.eventService.deleteEvent(String(req.params.id));
      res.json({ success: true, message: 'Event deleted successfully' });
    } catch (err) {
      next(err);
    }
  };
}
