import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { User } from '../models/User.js';
import { requireAuth, TOKEN_COOKIE_NAME } from '../middleware/requireAuth.js';

const router = express.Router();

function normalizeEmail(value) {
  return (value || '').trim().toLowerCase();
}

function getCookieOptions() {
  const cookieSecure =
    process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true';

  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: cookieSecure,
    // 7 days
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

router.post('/signup', async (req, res) => {
  try {
    const { email, password, role } = req.body || {};
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password || !role) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    if (!['manager', 'employee'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password is too short.' });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'Email already in use.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: normalizedEmail,
      role,
      passwordHash,
    });

    return res.status(201).json({ email: user.email, role: user.role });
  } catch {
    return res.status(500).json({ error: 'Signup failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: 'Server misconfigured.' });
    }

    const token = jwt.sign(
      { email: user.email, role: user.role },
      secret,
      {
        subject: user._id.toString(),
        expiresIn: '7d',
      }
    );

    res.cookie(TOKEN_COOKIE_NAME, token, getCookieOptions());
    return res.json({ email: user.email, role: user.role });
  } catch {
    return res.status(500).json({ error: 'Login failed.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({
    id: req.user.id,
    email: req.user.email,
    role: req.user.role,
  });
});

router.post('/logout', (req, res) => {
  const cookieSecure =
    process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true';

  res.clearCookie(TOKEN_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: cookieSecure,
  });
  return res.json({ ok: true });
});

export default router;

