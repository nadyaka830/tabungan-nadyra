import { Router, Response, NextFunction } from 'express';
import { AuthenticatedRequest, authMiddleware } from '../middlewares/auth.middleware.ts';
import { GoalService } from '../services/goal.service.ts';

export const goalRouter = Router();

goalRouter.use(authMiddleware);

goalRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const goals = GoalService.getAllGoals();
  res.json({
    success: true,
    data: goals,
  });
});

goalRouter.get('/:id', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const goal = GoalService.getGoalById(req.params.id);
  if (!goal) {
    res.status(404).json({ error: 'Goal tidak ditemukan.' });
    return;
  }
  res.json({
    success: true,
    data: goal,
  });
});

goalRouter.post('/', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, target_amount, deadline, image_url } = req.body;
    const created = GoalService.createGoal(
      {
        name,
        description,
        target_amount: Number(target_amount),
        deadline,
        image_url,
      },
      req.user!.id,
      req.user!.name
    );

    res.status(201).json({
      success: true,
      message: 'Target tabungan berhasil dibuat.',
      data: created,
    });
  } catch (err: any) {
    next(err);
  }
});

goalRouter.put('/:id', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, description, target_amount, deadline, image_url, status } = req.body;

    const updated = GoalService.updateGoal(
      id,
      {
        name,
        description,
        target_amount: target_amount !== undefined ? Number(target_amount) : undefined,
        deadline,
        image_url,
        status,
      },
      req.user!.id,
      req.user!.name
    );

    res.json({
      success: true,
      message: 'Target tabungan berhasil diperbarui.',
      data: updated,
    });
  } catch (err: any) {
    next(err);
  }
});

goalRouter.delete('/:id', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = GoalService.deleteGoal(id, req.user!.id, req.user!.name);
    res.json(result);
  } catch (err: any) {
    next(err);
  }
});
