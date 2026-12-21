import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

/**
 * Validates the `x-organizer-key` request header against the server-side `ORGANIZER_KEY`.
 *
 * Temporary shared-key protection for local MVP evaluation — NOT production authentication.
 * Fails closed: returns false whenever ORGANIZER_KEY is unset or empty.
 */
export function isValidOrganizerRequest(req: Request): boolean {
  const configuredKey = (process.env.ORGANIZER_KEY ?? env.organizerKey ?? '').trim();
  if (!configuredKey) {
    return false;
  }

  const providedKey = req.header('x-organizer-key')?.trim();
  if (!providedKey) {
    return false;
  }

  const expectedBuf = Buffer.from(configuredKey, 'utf8');
  const providedBuf = Buffer.from(providedKey, 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Express middleware that requires a valid `x-organizer-key` header.
 * Returns HTTP 401 when the key is missing, invalid, or unconfigured on the server.
 */
export function requireOrganizer(req: Request, res: Response, next: NextFunction): void {
  if (!isValidOrganizerRequest(req)) {
    res.status(401).json({
      error: 'Organizer authorization required. Provide a valid x-organizer-key header.',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  next();
}
