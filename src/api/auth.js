import { apiFetch } from './http';

export async function login({ email, password }) {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export async function signup({ email, password, role }) {
  return apiFetch('/auth/signup', {
    method: 'POST',
    body: { email, password, role },
  });
}

export async function me() {
  return apiFetch('/auth/me');
}

export async function logout() {
  return apiFetch('/auth/logout', { method: 'POST' });
}

