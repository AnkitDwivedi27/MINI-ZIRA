import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { connectMongo } from './db.js';
import authRoutes from './routes/auth.js';
import projectsRoutes from './routes/projects.js';

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

app.get('/health', (req, res) => {
  return res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectsRoutes);

// Basic 404
app.use((req, res) => {
  return res.status(404).json({ error: 'Not found' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

const port = process.env.PORT || 4000;

connectMongo()
  .then(() => {
    app.listen(port, () => {
      console.log(`Backend listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect MongoDB', err);
    process.exit(1);
  });

