import { describe, it, expect } from '@jest/globals';
import { pickPlaceName } from '../src/services/geocodingService';

describe('pickPlaceName', () => {
  it('prefers the street name', () => {
    const results = [
      { addressComponents: [{ longText: 'Nasr City', types: ['sublocality'] }, { longText: 'Abbas El Akkad', types: ['route'] }] },
    ];
    expect(pickPlaceName(results)).toBe('Abbas El Akkad');
  });

  it('falls back to the neighbourhood when there is no street', () => {
    const results = [{ addressComponents: [{ longText: 'Zamalek', types: ['neighborhood'] }] }];
    expect(pickPlaceName(results)).toBe('Zamalek');
  });

  it('uses the formatted address when no part matches', () => {
    expect(pickPlaceName([{ addressComponents: [], formattedAddress: 'Cairo, Egypt' }])).toBe('Cairo, Egypt');
  });

  it('returns null for no results', () => {
    expect(pickPlaceName([])).toBeNull();
  });
});
