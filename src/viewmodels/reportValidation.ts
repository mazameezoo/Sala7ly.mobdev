import { HazardCategory } from '../models/report';

export interface ReportInput {
  photoUri: string | null;
  category: HazardCategory | null;
  description: string;
  hasLocation: boolean;
}

export interface ReportErrors {
  photo?: string;
  category?: string;
  description?: string;
  location?: string;
}

export function validateReport(input: ReportInput): ReportErrors {
  const errors: ReportErrors = {};
  const length = input.description.trim().length;
  if (!input.photoUri) errors.photo = 'Add a photo so other drivers can check the hazard.';
  if (!input.category) errors.category = 'Choose a hazard category.';
  if (length < 10) errors.description = `Describe the hazard in at least 10 characters (${length}/10).`;
  if (length > 1000) errors.description = 'Keep the description under 1000 characters.';
  if (!input.hasLocation) errors.location = 'Your location is not ready yet.';
  return errors;
}

export function isReportValid(errors: ReportErrors): boolean {
  return Object.keys(errors).length === 0;
}
