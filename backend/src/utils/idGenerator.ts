import crypto from 'crypto';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function randomSegment(length: number): string {
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return result;
}

export function generateEventId(): string {
  return `evt_${randomSegment(8).toLowerCase()}`;
}

/**
 * Generates an opaque, human-readable unique registration identifier.
 * Safe for QR code embedding — contains no PII or secrets.
 */
export function generateRegistrationId(): string {
  return `EVT-${randomSegment(4)}-${randomSegment(4)}`;
}
