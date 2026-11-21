export type HazardCategory = 'Pothole' | 'Broken light' | 'Accident' | 'Flooding';

export const HAZARD_CATEGORIES: HazardCategory[] = [
  'Pothole',
  'Broken light',
  'Accident',
  'Flooding',
];

export type ReportStatus = 'submitted' | 'verified' | 'in_progress' | 'fixed';

export interface Coords {
  latitude: number;
  longitude: number;
}

export interface Report {
  id: string;
  category: HazardCategory;
  location: string;
  createdAt: string;
  status: ReportStatus;
  verifications: number;
  latitude: number;
  longitude: number;
  description?: string;
  photoUri?: string;
  userId?: string;
}

export interface StatusUpdate {
  id: string;
  from: ReportStatus;
  to: ReportStatus;
  createdAt: string;
}
