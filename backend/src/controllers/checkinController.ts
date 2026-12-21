import { NextFunction, Request, Response } from 'express';
import { CheckInService } from '../services/checkinService.js';
import { checkInSchema } from '../utils/validation.js';

export class CheckInController {
  constructor(private readonly checkInService: CheckInService) {}

  checkIn = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = checkInSchema.parse(req.body);
      const result = await this.checkInService.checkInTicket(parsed);
      const statusCode =
        result.status === 'checked_in'
          ? 200
          : result.status === 'already_checked_in'
            ? 409
            : 404;

      res.status(statusCode).json(result);
    } catch (err) {
      next(err);
    }
  };
}
