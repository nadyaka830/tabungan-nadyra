import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.ts';
import { db } from '../database/db.ts';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    username: string;
    name: string;
  };
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const customUserId = (req.headers['x-user-id'] as string) || null;

  // 1. Try Bearer token if provided
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const payload = AuthService.verifyToken(token);
      req.user = payload;
      return next();
    } catch {
      // Fallback gracefully
    }
  }

  // 2. Try x-user-id header
  if (customUserId) {
    const matchedUser = db.schema.users.find((u) => u.id === customUserId || u.username.toLowerCase() === customUserId.toLowerCase());
    if (matchedUser) {
      req.user = {
        id: matchedUser.id,
        username: matchedUser.username,
        name: matchedUser.name,
      };
      return next();
    }
  }

  // 3. Seamless default to first couple user (Nadyaka) so login is never required
  const defaultUser = db.schema.users[0] || {
    id: 'usr-nadyaka-001',
    username: 'nadyaka',
    name: 'Nadyaka',
  };

  req.user = {
    id: defaultUser.id,
    username: defaultUser.username,
    name: defaultUser.name,
  };

  next();
}

