export const applicationStatuses = ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'] as const;

export type ApplicationStatus = (typeof applicationStatuses)[number];

export interface SalaryRange {
  min?: number;
  max?: number;
  currency?: string;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  jdLink?: string;
  jdText?: string;
  notes?: string;
  dateApplied: string;
  status: ApplicationStatus;
  salaryRange?: SalaryRange | null;
  location?: string;
  seniority?: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  resumeSuggestions: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ParsedJobDetails {
  companyName: string;
  role: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  seniority: string;
  location: string;
}

export interface ApplicationStats {
  Applied: number;
  'Phone Screen': number;
  Interview: number;
  Offer: number;
  Rejected: number;
}

export interface ApplicationFormPayload {
  company: string;
  role: string;
  jdLink?: string;
  jdText?: string;
  notes?: string;
  dateApplied?: string;
  status: ApplicationStatus;
  salaryRange?: SalaryRange | null;
  location?: string;
  seniority?: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  resumeSuggestions: string[];
}
