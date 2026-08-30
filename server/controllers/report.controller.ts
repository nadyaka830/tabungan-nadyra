import { Router, Response } from 'express';
import { AuthenticatedRequest, authMiddleware } from '../middlewares/auth.middleware.ts';
import { ReportService } from '../services/report.service.ts';

export const reportRouter = Router();

reportRouter.use(authMiddleware);

reportRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const { period, year } = req.query;
  const data = ReportService.getFinancialSummary({
    period: period as any,
    year: year ? Number(year) : undefined,
  });

  res.json({
    success: true,
    data,
  });
});
