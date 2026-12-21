import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { generalLimiter, strictLimiter } from './middleware/rateLimitMiddleware.js';

import publicRoutes from './routes/publicRoutes.js';
import authRoutes from './routes/authRoutes.js';
import eventsRoutes from './routes/eventsRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import albumsRoutes from './routes/albumsRoutes.js';
import activitiesRoutes from './routes/activitiesRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import announcementsRoutes from './routes/announcementsRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import volunteersRoutes from './routes/volunteersRoutes.js';
import storageRoutes from './routes/storageRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || env.corsOrigins.includes(origin) || env.corsOrigins.includes('*')) {
          cb(null, true);
        } else {
          cb(new Error(`Origin not allowed by CORS: ${origin}`));
        }
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use('/api', generalLimiter);

  app.use('/api', publicRoutes);
  app.use('/api/auth', strictLimiter, authRoutes);
  app.use('/api/events', eventsRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/albums', albumsRoutes);
  app.use('/api/activities', activitiesRoutes);
  app.use('/api/team', teamRoutes);
  app.use('/api/announcements', announcementsRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/volunteers', volunteersRoutes);
  app.use('/api/storage', storageRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
