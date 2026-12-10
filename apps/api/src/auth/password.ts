import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const keyLength = 64;

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, (error, key) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt);
  return `${salt}:${key.toString('hex')}`;
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [salt, storedHex] = encoded.split(':');

  if (!salt || !storedHex || storedHex.length !== keyLength * 2) {
    return false;
  }

  const candidate = await deriveKey(password, salt);
  const stored = Buffer.from(storedHex, 'hex');
  return candidate.length === stored.length && timingSafeEqual(candidate, stored);
}
