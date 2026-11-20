export type UserRole = 'driver' | 'authority' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Profile {
  name: string;
  email: string;
  alertsOn: boolean;
}
