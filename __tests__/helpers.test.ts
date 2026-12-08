import { describe, it, expect } from '@jest/globals';
import { formatTimeAgo, distanceMeters, formatDistance, plural, dbError, isNetworkError } from '../src/services/helpers';

describe('formatTimeAgo', () => {
  const now = new Date('2026-12-08T12:00:00Z').getTime();

  it('shows Just now under a minute', () => {
    expect(formatTimeAgo('2026-12-08T11:59:30Z', now)).toBe('Just now');
  });

  it('shows minutes, hours and days', () => {
    expect(formatTimeAgo('2026-12-08T11:45:00Z', now)).toBe('15 min ago');
    expect(formatTimeAgo('2026-12-08T09:00:00Z', now)).toBe('3 h ago');
    expect(formatTimeAgo('2026-12-06T12:00:00Z', now)).toBe('2 d ago');
  });
});

describe('distance', () => {
  it('is zero for the same point', () => {
    const p = { latitude: 30.0444, longitude: 31.2357 };
    expect(distanceMeters(p, p)).toBe(0);
  });

  it('measures about 111 km for one degree of latitude', () => {
    const d = distanceMeters({ latitude: 30, longitude: 31 }, { latitude: 31, longitude: 31 });
    expect(d).toBeGreaterThan(110000);
    expect(d).toBeLessThan(112000);
  });

  it('formats metres and kilometres', () => {
    expect(formatDistance(347)).toBe('350 m');
    expect(formatDistance(2540)).toBe('2.5 km');
  });
});

describe('plural', () => {
  it('adds s except for one', () => {
    expect(plural(1, 'check')).toBe('1 check');
    expect(plural(3, 'check')).toBe('3 checks');
  });
});

describe('dbError', () => {
  it('turns network failures into a friendly message', () => {
    expect(isNetworkError({ message: 'TypeError: Network request failed' })).toBe(true);
    expect(dbError({ message: 'Failed to fetch' }, 'Could not load').message).toBe('No internet connection. Check your network and try again.');
  });

  it('uses the fallback for other errors', () => {
    expect(dbError({ message: 'duplicate key' }, 'Could not load').message).toBe('Could not load');
  });
});
