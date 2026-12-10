import { hashPassword, verifyPassword } from './password.js';
import { readCookie } from './session.guard.js';

describe('password hashing', () => {
  it('stores a salted hash and verifies only the matching password', async () => {
    const password = 'correct horse battery staple';
    const hash = await hashPassword(password);

    expect(hash).not.toContain(password);
    await expect(verifyPassword(password, hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong password', hash)).resolves.toBe(false);
  });

  it('rejects malformed stored hashes without throwing', async () => {
    await expect(verifyPassword('password', 'not-a-valid-hash')).resolves.toBe(false);
  });

  it('treats malformed encoded cookies as missing session data', () => {
    expect(readCookie('sensai_session=%E0%A4%A', 'sensai_session')).toBeUndefined();
  });
});
