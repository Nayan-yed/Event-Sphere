import { NextFunction, Request, Response } from 'express';
import { OrganizerService } from '../services/organizerService.js';

export class OrganizerController {
  constructor(private readonly organizerService: OrganizerService) {}

  getDashboard = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dashboard = await this.organizerService.getDashboardStats();
      res.json(dashboard);
    } catch (err) {
      next(err);
    }
  };

  getEventAttendees = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.organizerService.getEventAttendees(String(req.params.id));
      res.json(data);
    } catch (err) {
      next(err);
    }
  };
}
