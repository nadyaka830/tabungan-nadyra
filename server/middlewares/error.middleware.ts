import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction): void {
  console.error('[API Error]:', err?.message || err);
  const status = err.status || 400;
  const message = err.message || 'Terjadi kesalahan pada sistem.';

  res.status(status).json({
    success: false,
    error: message,
  });
}
