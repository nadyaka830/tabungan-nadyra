import { Router, Response, NextFunction } from 'express';
import { AuthenticatedRequest, authMiddleware } from '../middlewares/auth.middleware.ts';
import { SavingPlanService } from '../services/saving-plan.service.ts';

export const savingPlanRouter = Router();

savingPlanRouter.use(authMiddleware);

savingPlanRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const plans = SavingPlanService.getSavingPlans();
  res.json({
    success: true,
    data: plans,
  });
});

savingPlanRouter.put('/', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { nadyakaWeeklyRate, araWeeklyRate } = req.body;
    const updated = SavingPlanService.updateSavingPlans(
      {
        nadyakaWeeklyRate: Number(nadyakaWeeklyRate || 0),
        araWeeklyRate: Number(araWeeklyRate || 0),
      },
      req.user!.id,
      req.user!.name
    );

    res.json({
      success: true,
      message: 'Rencana tabungan mingguan berhasil disimpan.',
      data: updated,
    });
  } catch (err: any) {
    next(err);
  }
});
