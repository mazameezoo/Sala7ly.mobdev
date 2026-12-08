import { describe, it, expect } from '@jest/globals';
import { validateReport, isReportValid, ReportInput } from '../src/viewmodels/reportValidation';

const valid: ReportInput = {
  photoUri: 'file:///photo.jpg',
  category: 'Pothole',
  description: 'Deep pothole in the right lane',
  hasLocation: true,
};

describe('validateReport', () => {
  it('passes a complete report', () => {
    const errors = validateReport(valid);
    expect(errors).toEqual({});
    expect(isReportValid(errors)).toBe(true);
  });

  it('requires a photo, category and location', () => {
    const errors = validateReport({ ...valid, photoUri: null, category: null, hasLocation: false });
    expect(errors.photo).toBeDefined();
    expect(errors.category).toBeDefined();
    expect(errors.location).toBeDefined();
    expect(isReportValid(errors)).toBe(false);
  });

  it('rejects a description under 10 characters and shows the count', () => {
    const errors = validateReport({ ...valid, description: '  short  ' });
    expect(errors.description).toBe('Describe the hazard in at least 10 characters (5/10).');
  });

  it('rejects a description over 1000 characters', () => {
    const errors = validateReport({ ...valid, description: 'a'.repeat(1001) });
    expect(errors.description).toBe('Keep the description under 1000 characters.');
  });
});
