import { describe, it, expect } from '@jest/globals';
import { validateCredentials, EMAIL_RE } from '../src/viewmodels/validation';

describe('validateCredentials', () => {
  it('accepts a valid email and password', () => {
    expect(validateCredentials('mazen@bue.edu.eg', 'secret12')).toBeNull();
  });

  it('rejects an invalid email', () => {
    expect(validateCredentials('mazen.bue', 'secret12')).toBe('Enter a valid email address.');
  });

  it('rejects a password shorter than 6 characters', () => {
    expect(validateCredentials('mazen@bue.edu.eg', '123')).toBe('Password must be at least 6 characters.');
  });

  it('ignores spaces around the email', () => {
    expect(validateCredentials('  mazen@bue.edu.eg  ', 'secret12')).toBeNull();
  });

  it('matches only real email shapes', () => {
    expect(EMAIL_RE.test('a@b.co')).toBe(true);
    expect(EMAIL_RE.test('a b@c.co')).toBe(false);
  });
});
