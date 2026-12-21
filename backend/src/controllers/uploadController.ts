import { NextFunction, Request, Response } from 'express';
import { IFileStorageAdapter } from '../repositories/interfaces.js';
import { AppError } from '../middleware/errorHandler.js';

export class UploadController {
  constructor(private readonly fileStorage: IFileStorageAdapter) {}

  uploadPoster = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.file) {
        throw new AppError(400, 'Please attach an image file under the "poster" field.', 'FILE_REQUIRED');
      }

      const stored = await this.fileStorage.savePoster({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
      });

      res.status(201).json(stored);
    } catch (err) {
      next(err);
    }
  };
}
