import express from 'express';

import { requireAuth } from '../middleware/requireAuth.js';
import { Project } from '../models/Project.js';

const router = express.Router();

router.use(requireAuth);

function normalizeEmail(value) {
  return (value || '').trim().toLowerCase();
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function assertManager(req, res) {
  if (req.user?.role !== 'manager') {
    res.status(403).json({ error: 'Forbidden' });
    return false;
  }
  return true;
}

const STATUS_SET = new Set(['todo', 'in-progress', 'done']);
const PRIORITY_SET = new Set(['low', 'medium', 'high']);

function cleanTaskUpdateForManager(body) {
  const updates = {};
  if (typeof body.title === 'string') updates.title = body.title.trim();
  if (typeof body.description === 'string')
    updates.description = body.description.trim();
  if (typeof body.status === 'string' && STATUS_SET.has(body.status))
    updates.status = body.status;
  if (typeof body.priority === 'string' && PRIORITY_SET.has(body.priority))
    updates.priority = body.priority;
  if (typeof body.assignee === 'string')
    updates.assignee = body.assignee.trim();
  return updates;
}

function cleanTaskUpdateForEmployee(body) {
  // Employee can only change status.
  const keys = Object.keys(body || {});
  const allowedKeys = ['status'];
  const hasDisallowed = keys.some((k) => !allowedKeys.includes(k));
  if (hasDisallowed) return { error: 'Employee can only update status.' };

  if (!body?.status || typeof body.status !== 'string' || !STATUS_SET.has(body.status)) {
    return { error: 'Invalid status.' };
  }

  return { status: body.status };
}

// GET /api/projects
router.get('/', async (req, res) => {
  const role = req.user?.role;
  if (role !== 'manager' && role !== 'employee') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const projects = await Project.find({}).lean();
    if (role === 'manager') {
      return res.json({ projects });
    }

    // Employee: filter tasks to those assigned to their email.
    const myEmail = normalizeEmail(req.user.email);
    const filteredProjects = projects
      .map((p) => ({
        ...p,
        tasks: (p.tasks || []).filter(
          (t) => normalizeEmail(t.assignee) === myEmail
        ),
      }))
      .filter((p) => p.tasks.length > 0);

    return res.json({ projects: filteredProjects });
  } catch {
    return res.status(500).json({ error: 'Failed to load projects.' });
  }
});

// POST /api/projects (manager only)
router.post('/', async (req, res) => {
  if (!assertManager(req, res)) return;

  try {
    const name = (req.body?.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Missing project name.' });

    const project = await Project.create({
      id: generateId(),
      name,
      tasks: [],
    });

    return res.status(201).json({ project });
  } catch {
    return res.status(500).json({ error: 'Failed to create project.' });
  }
});

// POST /api/projects/:projectId/tasks (manager only)
router.post('/:projectId/tasks', async (req, res) => {
  if (!assertManager(req, res)) return;

  const { projectId } = req.params;
  try {
    const project = await Project.findOne({ id: projectId });
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    const title = (req.body?.title || '').trim();
    const description = (req.body?.description || '').trim();
    const priority = req.body?.priority || 'medium';
    const status = 'todo';
    const assignee = (req.body?.assignee || '').trim();

    if (!title) return res.status(400).json({ error: 'Missing title.' });
    if (!PRIORITY_SET.has(priority)) {
      return res.status(400).json({ error: 'Invalid priority.' });
    }
    // assignee may be empty; UI allows that depending on screen.

    project.tasks.push({
      id: generateId(),
      title,
      description,
      status,
      priority,
      assignee,
    });

    await project.save();
    return res.status(201).json({ project });
  } catch {
    return res.status(500).json({ error: 'Failed to add task.' });
  }
});

// PATCH /api/projects/:projectId/tasks/:taskId (manager or employee)
router.patch('/:projectId/tasks/:taskId', async (req, res) => {
  const { projectId, taskId } = req.params;

  try {
    const project = await Project.findOne({ id: projectId });
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    const task = project.tasks.find((t) => t.id === taskId);
    if (!task) return res.status(404).json({ error: 'Task not found.' });

    const role = req.user?.role;
    if (role === 'employee') {
      const cleaned = cleanTaskUpdateForEmployee(req.body);
      if (cleaned.error) return res.status(400).json({ error: cleaned.error });

      const myEmail = normalizeEmail(req.user.email);
      const taskEmail = normalizeEmail(task.assignee);
      if (!taskEmail || taskEmail !== myEmail) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      task.status = cleaned.status;
    } else if (role === 'manager') {
      const updates = cleanTaskUpdateForManager(req.body);
      if (updates.status && !STATUS_SET.has(updates.status)) {
        return res.status(400).json({ error: 'Invalid status.' });
      }
      if (updates.priority && !PRIORITY_SET.has(updates.priority)) {
        return res.status(400).json({ error: 'Invalid priority.' });
      }

      // Apply partial updates.
      Object.assign(task, updates);
    } else {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await project.save();
    return res.json({ project });
  } catch {
    return res.status(500).json({ error: 'Failed to update task.' });
  }
});

// DELETE /api/projects/:projectId/tasks/:taskId (manager only)
router.delete('/:projectId/tasks/:taskId', async (req, res) => {
  if (!assertManager(req, res)) return;

  const { projectId, taskId } = req.params;
  try {
    const project = await Project.findOne({ id: projectId });
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    project.tasks = project.tasks.filter((t) => t.id !== taskId);
    await project.save();
    return res.json({ project });
  } catch {
    return res.status(500).json({ error: 'Failed to delete task.' });
  }
});

export default router;

