import { apiClient } from '../../../shared/api/client';
import type { AuthResponse, AuthUser } from '../types';

export async function registerUser(payload: { email: string; password: string }): Promise<AuthUser> {
  const response = await apiClient.post<AuthResponse>('/api/auth/register', payload);
  return response.data.user;
}

export async function loginUser(payload: { email: string; password: string }): Promise<AuthUser> {
  const response = await apiClient.post<AuthResponse>('/api/auth/login', payload);
  return response.data.user;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await apiClient.get<AuthResponse>('/api/auth/me');
  return response.data.user;
}

export async function logoutUser(): Promise<void> {
  await apiClient.post('/api/auth/logout');
}
