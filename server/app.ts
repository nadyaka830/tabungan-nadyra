import express from 'express';
import { authRouter } from './controllers/auth.controller.ts';
import { dashboardRouter } from './controllers/dashboard.controller.ts';
import { transactionRouter } from './controllers/transaction.controller.ts';
import { goalRouter } from './controllers/goal.controller.ts';
import { savingPlanRouter } from './controllers/saving-plan.controller.ts';
import { reportRouter } from './controllers/report.controller.ts';
import {
  noteRouter,
  journeyRouter,
  achievementRouter,
  settingsRouter,
  notificationRouter,
  auditRouter,
  backupRouter,
} from './controllers/features.controller.ts';
import { errorHandler } from './middlewares/error.middleware.ts';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      app: 'Tabungan Nadyaka & Ara ❤️',
      time: new Date().toISOString(),
    });
  });

  // API Route Registration
  app.use('/api/auth', authRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/transactions', transactionRouter);
  app.use('/api/goals', goalRouter);
  app.use('/api/saving-plans', savingPlanRouter);
  app.use('/api/reports', reportRouter);
  app.use('/api/notes', noteRouter);
  app.use('/api/journey', journeyRouter);
  app.use('/api/achievements', achievementRouter);
  app.use('/api/settings', settingsRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/audit-logs', auditRouter);
  app.use('/api/backup', backupRouter);

  // Global Error Handler for API routes
  app.use(errorHandler);

  return app;
}
