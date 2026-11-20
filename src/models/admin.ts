import { Report } from './report';
import { UserRole } from './user';

export interface AdminReport extends Report {
  reporterEmail: string;
  createdOn: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  reportCount: number;
  joined: string;
}
