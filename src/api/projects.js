import { apiFetch } from './http';

export async function getProjects() {
  const data = await apiFetch('/projects', { method: 'GET' });
  return data.projects || [];
}

export async function createProject({ name }) {
  const data = await apiFetch('/projects', { method: 'POST', body: { name } });
  return data.project;
}

export async function addTask({ projectId, title, description, priority, assignee }) {
  const data = await apiFetch(`/projects/${projectId}/tasks`, {
    method: 'POST',
    body: { title, description, priority, assignee },
  });
  return data.project;
}

export async function patchTask({ projectId, taskId, updates }) {
  const data = await apiFetch(`/projects/${projectId}/tasks/${taskId}`, {
    method: 'PATCH',
    body: updates,
  });
  return data.project;
}

export async function deleteTask({ projectId, taskId }) {
  const data = await apiFetch(`/projects/${projectId}/tasks/${taskId}`, {
    method: 'DELETE',
  });
  return data.project;
}

