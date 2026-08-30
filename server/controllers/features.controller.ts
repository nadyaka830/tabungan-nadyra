import { Router, Response, NextFunction } from 'express';
import { AuthenticatedRequest, authMiddleware } from '../middlewares/auth.middleware.ts';
import { NoteService } from '../services/note.service.ts';
import { JourneyService } from '../services/journey.service.ts';
import { AchievementService } from '../services/achievement.service.ts';
import { DiscordService } from '../services/discord.service.ts';
import { AuditLogService } from '../services/audit.service.ts';
import { BackupService } from '../services/backup.service.ts';

// 1. Notes Router
export const noteRouter = Router();
noteRouter.use(authMiddleware);

noteRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, data: NoteService.getNotes() });
});

noteRouter.post('/', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { title, content, is_pinned } = req.body;
    const note = NoteService.createNote({ title, content, is_pinned }, req.user!.id, req.user!.name);
    res.status(201).json({ success: true, data: note });
  } catch (err: any) {
    next(err);
  }
});

noteRouter.put('/:id', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { title, content, is_pinned } = req.body;
    const note = NoteService.updateNote(id, { title, content, is_pinned }, req.user!.id, req.user!.name);
    res.json({ success: true, data: note });
  } catch (err: any) {
    next(err);
  }
});

noteRouter.delete('/:id', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = NoteService.deleteNote(req.params.id, req.user!.id, req.user!.name);
    res.json(result);
  } catch (err: any) {
    next(err);
  }
});

// 2. Journey Router
export const journeyRouter = Router();
journeyRouter.use(authMiddleware);

journeyRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, data: JourneyService.getMilestones() });
});

journeyRouter.post('/', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { title, description, date, amount, image_url } = req.body;
    const ms = JourneyService.addMilestone({ title, description, date, amount, image_url }, req.user!.id, req.user!.name);
    res.status(201).json({ success: true, data: ms });
  } catch (err: any) {
    next(err);
  }
});

journeyRouter.delete('/:id', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = JourneyService.deleteMilestone(req.params.id, req.user!.id, req.user!.name);
    res.json(result);
  } catch (err: any) {
    next(err);
  }
});

// 3. Achievement Router
export const achievementRouter = Router();
achievementRouter.use(authMiddleware);

achievementRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, data: AchievementService.getAchievements() });
});

// 4. Settings & Discord Router
export const settingsRouter = Router();
settingsRouter.use(authMiddleware);

settingsRouter.get('/discord', (req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, data: DiscordService.getWebhookStatus() });
});

settingsRouter.post('/discord', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { url, name } = req.body;
    const status = DiscordService.saveWebhook(url, req.user!.id, req.user!.name, name);
    res.json({ success: true, message: 'Webhook Discord berhasil disimpan dan diaktifkan.', data: status });
  } catch (err: any) {
    next(err);
  }
});

settingsRouter.delete('/discord', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const status = DiscordService.removeWebhook(req.user!.id, req.user!.name);
    res.json({ success: true, message: 'Webhook Discord berhasil dinonaktifkan.', data: status });
  } catch (err: any) {
    next(err);
  }
});

settingsRouter.post('/discord/test', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await DiscordService.sendTestNotification(req.user!.id, req.user!.name);
    res.json({ success: true, message: result.message });
  } catch (err: any) {
    next(err);
  }
});

// 5. Notifications Router
export const notificationRouter = Router();
notificationRouter.use(authMiddleware);

notificationRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const { page, limit } = req.query;
  const logs = DiscordService.getNotificationLogs(page ? Number(page) : 1, limit ? Number(limit) : 20);
  res.json({ success: true, data: logs });
});

notificationRouter.post('/:id/retry', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await DiscordService.retryNotification(req.params.id, req.user!.id, req.user!.name);
    res.json(result);
  } catch (err: any) {
    next(err);
  }
});

// 6. Audit Logs Router
export const auditRouter = Router();
auditRouter.use(authMiddleware);

auditRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const { page, limit } = req.query;
  const result = AuditLogService.getLogs(page ? Number(page) : 1, limit ? Number(limit) : 25);
  res.json({ success: true, data: result });
});

// 7. Backup Router
export const backupRouter = Router();
backupRouter.use(authMiddleware);

backupRouter.get('/export/json', (req: AuthenticatedRequest, res: Response) => {
  const data = BackupService.exportJSON(req.user!.id, req.user!.name);
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=tabungan_nadyaka_ara_${Date.now()}.json`);
  res.json(data);
});

backupRouter.get('/export/csv', (req: AuthenticatedRequest, res: Response) => {
  const csv = BackupService.exportTransactionsCSV(req.user!.id, req.user!.name);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename=transaksi_nadyaka_ara_${Date.now()}.csv`);
  res.send(csv);
});
