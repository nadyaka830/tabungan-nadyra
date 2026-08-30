import { Router, Response } from 'express';
import { AuthService } from '../services/auth.service.ts';
import { AuditLogService } from '../services/audit.service.ts';
import { AuthenticatedRequest, authMiddleware } from '../middlewares/auth.middleware.ts';

export const authRouter = Router();

authRouter.get('/users', (req, res) => {
  res.json({
    success: true,
    data: AuthService.getAllUsers(),
  });
});

authRouter.get('/me', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user ? AuthService.getUserById(req.user.id) : null;
  const defaultUser = user || AuthService.getAllUsers()[0];
  
  res.json({
    success: true,
    data: {
      user: user ? AuthService.toDTO(user) : defaultUser,
      allUsers: AuthService.getAllUsers(),
    },
  });
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ error: 'Username dan password wajib diisi.' });
      return;
    }

    const result = await AuthService.login(username, password);

    AuditLogService.log({
      user_id: result.user.id,
      user_name: result.user.name,
      action: 'LOGIN',
      entity_type: 'USER',
      entity_id: result.user.id,
      ip_address: req.ip || (req.headers['x-forwarded-for'] as string) || null,
      details: { username: result.user.username },
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(401).json({ error: err.message || 'Login gagal.' });
  }
});

authRouter.get('/me', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Tidak terotentikasi.' });
    return;
  }
  const user = AuthService.getUserById(req.user.id);
  if (!user) {
    res.status(404).json({ error: 'User tidak ditemukan.' });
    return;
  }

  res.json({
    success: true,
    data: {
      user: AuthService.toDTO(user),
      allUsers: AuthService.getAllUsers(),
    },
  });
});

authRouter.post('/logout', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  if (req.user) {
    AuditLogService.log({
      user_id: req.user.id,
      user_name: req.user.name,
      action: 'LOGOUT',
      entity_type: 'USER',
      entity_id: req.user.id,
      details: { timestamp: new Date().toISOString() },
    });
  }
  res.json({ success: true, message: 'Berhasil keluar.' });
});
