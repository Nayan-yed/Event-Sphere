import { Router } from 'express';
import { EventController } from '../controllers/eventController.js';
import { RegistrationController } from '../controllers/registrationController.js';
import { OrganizerController } from '../controllers/organizerController.js';
import { CheckInController } from '../controllers/checkinController.js';
import { UploadController } from '../controllers/uploadController.js';
import { posterUpload } from '../middleware/upload.js';
import { requireOrganizer } from '../middleware/requireOrganizer.js';
import { env } from '../config/env.js';

export interface RouteControllers {
  eventController: EventController;
  registrationController: RegistrationController;
  organizerController: OrganizerController;
  checkInController: CheckInController;
  uploadController: UploadController;
}

export function createApiRouter(controllers: RouteControllers): Router {
  const router = Router();

  // Health & runtime metadata
  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'eventsphere-api',
      storageProvider: env.storageProvider,
      fileStorageProvider: env.fileStorageProvider,
      timestamp: new Date().toISOString(),
    });
  });

  // Event routes (public discovery + organizer-protected mutations)
  router.get('/events', controllers.eventController.listEvents);
  router.get('/events/:id', controllers.eventController.getEventById);
  router.post(
    '/events',
    requireOrganizer,
    posterUpload.single('poster'),
    controllers.eventController.createEvent,
  );
  router.put(
    '/events/:id',
    requireOrganizer,
    posterUpload.single('poster'),
    controllers.eventController.updateEvent,
  );
  router.delete('/events/:id', requireOrganizer, controllers.eventController.deleteEvent);

  // Registration routes (public attendee flow)
  router.post('/events/:id/register', controllers.registrationController.registerForEvent);
  router.get('/registrations', controllers.registrationController.listRegistrationsByEmail);
  router.get('/registrations/:id', controllers.registrationController.getRegistrationById);

  // Organizer routes (protected by shared organizer key)
  router.get('/organizer/dashboard', requireOrganizer, controllers.organizerController.getDashboard);
  router.get(
    '/organizer/events/:id/attendees',
    requireOrganizer,
    controllers.organizerController.getEventAttendees,
  );

  // Check-in route (organizer-only)
  router.post('/checkin', requireOrganizer, controllers.checkInController.checkIn);

  // Poster upload helper route (organizer-only, authorization before upload)
  router.post(
    '/uploads/poster',
    requireOrganizer,
    posterUpload.single('poster'),
    controllers.uploadController.uploadPoster,
  );

  return router;
}
