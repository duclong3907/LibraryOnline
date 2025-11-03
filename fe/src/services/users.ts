import { apiFetch } from './http';

export type User = {
  _id: string;
  email: string;
  name?: string;
  role: 'user' | 'admin';
  createdAt?: string;
  updatedAt?: string;
};

export async function listUsers() {
  return apiFetch<User[]>('/api/users');
}

export async function getUser(id: string) {
  return apiFetch<User>(`/api/users/${id}`);
}

export async function updateUser(id: string, data: Partial<{ email: string; name: string; role: 'user' | 'admin'; password: string }>) {
  return apiFetch<User>(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteUser(id: string) {
  return apiFetch<{ success: boolean }>(`/api/users/${id}`, {
    method: 'DELETE',
  });
}

