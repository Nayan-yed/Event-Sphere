import { NextFunction, Request, Response } from 'express';
import { RegistrationService } from '../services/registrationService.js';
import { registerAttendeeSchema } from '../utils/validation.js';

export class RegistrationController {
  constructor(private readonly registrationService: RegistrationService) {}

  registerForEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = registerAttendeeSchema.parse(req.body);
      const registration = await this.registrationService.registerForEvent(
        String(req.params.id),
        parsed,
      );
      res.status(201).json({ registration });
    } catch (err) {
      next(err);
    }
  };

  getRegistrationById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const registration = await this.registrationService.getRegistrationById(
        String(req.params.id),
      );
      res.json({ registration });
    } catch (err) {
      next(err);
    }
  };

  listRegistrationsByEmail = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const email = typeof req.query.email === 'string' ? req.query.email.trim() : '';
      if (!email) {
        res.status(400).json({ error: 'Email query parameter is required', code: 'EMAIL_REQUIRED' });
        return;
      }
      const registrations = await this.registrationService.getRegistrationsByEmail(email);
      res.json({ registrations });
    } catch (err) {
      next(err);
    }
  };
}
