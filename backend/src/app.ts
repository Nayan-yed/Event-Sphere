import express, { Express } from 'express';
import cors from 'cors';
import fs from 'fs';
import { env } from './config/env.js';
import { createRepositories } from './repositories/factory.js';
import { EventService } from './services/eventService.js';
import { RegistrationService } from './services/registrationService.js';
import { OrganizerService } from './services/organizerService.js';
import { CheckInService } from './services/checkinService.js';
import { EventController } from './controllers/eventController.js';
import { RegistrationController } from './controllers/registrationController.js';
import { OrganizerController } from './controllers/organizerController.js';
import { CheckInController } from './controllers/checkinController.js';
import { UploadController } from './controllers/uploadController.js';
import { createApiRouter } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigin.split(',').map((s) => s.trim()),
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization', 'x-organizer-key'],
    }),
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (!fs.existsSync(env.localUploadDir)) {
    fs.mkdirSync(env.localUploadDir, { recursive: true });
  }
  app.use('/uploads', express.static(env.localUploadDir));

  // Wire repositories -> services -> controllers
  const { eventRepository, registrationRepository, fileStorage } = createRepositories();

  const eventService = new EventService(eventRepository, registrationRepository);
  const registrationService = new RegistrationService(eventRepository, registrationRepository);
  const organizerService = new OrganizerService(eventRepository, registrationRepository);
  const checkInService = new CheckInService(eventRepository, registrationRepository);

  const eventController = new EventController(eventService, fileStorage);
  const registrationController = new RegistrationController(registrationService);
  const organizerController = new OrganizerController(organizerService);
  const checkInController = new CheckInController(checkInService);
  const uploadController = new UploadController(fileStorage);

  app.use(
    '/api',
    createApiRouter({
      eventController,
      registrationController,
      organizerController,
      checkInController,
      uploadController,
    }),
  );

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found', code: 'NOT_FOUND' });
  });

  app.use(errorHandler);

  return app;
}
