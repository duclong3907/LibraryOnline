import { apiFetch, setToken, clearToken, getToken } from './http';

type LoginResponse = {
  token: string;
  user: { email: string; name?: string; role: 'user' | 'admin' };
};

export async function login(email: string, password: string) {
  const data = await apiFetch<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  return data.user;
}

export async function register(email: string, password: string, name?: string) {
  const data = await apiFetch<LoginResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
  setToken(data.token);
  return data.user;
}

export async function me() {
  if (!getToken()) return null;
  try {
    return await apiFetch<{ email: string; name?: string; role: 'user' | 'admin' }>('/api/me');
  } catch {
    clearToken();
    return null;
  }
}

export function logout() {
  clearToken();
}


