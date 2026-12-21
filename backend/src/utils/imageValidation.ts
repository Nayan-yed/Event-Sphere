import { AppError } from '../middleware/errorHandler.js';

export type VerifiedImageExtension = '.png' | '.jpg' | '.gif' | '.webp';

/**
 * Validates raw image bytes using file signatures (magic bytes).
 * Supports PNG, JPEG, GIF (87a/89a), and WEBP only.
 */
export function detectVerifiedImageExtension(buffer: Buffer): VerifiedImageExtension {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    throw new AppError(
      400,
      'Invalid image file. Only valid PNG, JPEG, GIF, and WEBP images are allowed.',
      'INVALID_IMAGE_FILE',
    );
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }

  // GIF: GIF87a or GIF89a
  const gifHeader = buffer.subarray(0, 6).toString('ascii');
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return '.gif';
  }

  // WEBP: RIFF....WEBP
  const riffHeader = buffer.subarray(0, 4).toString('ascii');
  const webpHeader = buffer.subarray(8, 12).toString('ascii');
  if (riffHeader === 'RIFF' && webpHeader === 'WEBP') {
    return '.webp';
  }

  throw new AppError(
    400,
    'Unsupported or invalid image signature. Only PNG, JPEG, GIF, and WEBP images are allowed.',
    'INVALID_IMAGE_FILE',
  );
}
