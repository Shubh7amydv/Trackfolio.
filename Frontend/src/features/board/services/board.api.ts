import { apiClient } from '../../../shared/api/client';
import type {
  ApplicationFormPayload,
  ApplicationStats,
  JobApplication,
  ParsedJobDetails,
} from '../types';

interface ApplicationsResponse {
  applications: JobApplication[];
}

interface ApplicationResponse {
  application: JobApplication;
}

interface StatsResponse {
  stats: ApplicationStats;
}

export async function fetchApplications(): Promise<JobApplication[]> {
  const response = await apiClient.get<ApplicationsResponse>('/api/applications');
  return response.data.applications;
}

export async function fetchStats(): Promise<ApplicationStats> {
  const response = await apiClient.get<StatsResponse>('/api/applications/stats');
  return response.data.stats;
}

export async function createApplication(payload: ApplicationFormPayload): Promise<JobApplication> {
  const response = await apiClient.post<ApplicationResponse>('/api/applications', payload);
  return response.data.application;
}

export async function updateApplication(id: string, payload: Partial<ApplicationFormPayload>): Promise<JobApplication> {
  const response = await apiClient.patch<ApplicationResponse>(`/api/applications/${id}`, payload);
  return response.data.application;
}

export async function updateApplicationStatus(id: string, status: JobApplication['status']): Promise<JobApplication> {
  const response = await apiClient.patch<ApplicationResponse>(`/api/applications/${id}/status`, { status });
  return response.data.application;
}

export async function deleteApplication(id: string): Promise<void> {
  await apiClient.delete(`/api/applications/${id}`);
}

interface ParsedJobResponse {
  parsedJob: ParsedJobDetails;
}

interface SuggestionsResponse {
  suggestions: string[];
}

export async function parseJobDescription(jobDescription: string): Promise<ParsedJobDetails> {
  const response = await apiClient.post<ParsedJobResponse>('/api/ai/parse-job-description', { jobDescription });
  return response.data.parsedJob;
}

export async function getResumeSuggestions(
  jobDescription: string,
  parsedJob: ParsedJobDetails
): Promise<string[]> {
  const response = await apiClient.post<SuggestionsResponse>('/api/ai/resume-suggestions', {
    jobDescription,
    parsedJob,
  });

  return response.data.suggestions;
}
