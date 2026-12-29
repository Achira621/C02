import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { authMiddleware } from '../middleware/auth';
import { creditService } from '../container';

const router = Router();

const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Get user's credits
router.get('/', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const credits = await creditService.getAvailableCredits(userId);
    res.json({
      success: true,
      data: credits
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get credit history
router.get('/:id/history', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const creditId = req.params.id;
    const history = await creditService.getCreditHistory(creditId);
    res.json({
      success: true,
      data: history
    });
  } catch (error: any) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Retire credits
router.post('/:id/retire', [
  authMiddleware,
  body('amount').isInt({ min: 1 }),
  body('reason').notEmpty().trim()
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const creditId = req.params.id;
    const { amount, reason } = req.body;
    await creditService.retireCredits({ creditId, amount: Number(amount), reason });
    res.json({
      success: true,
      message: 'Credits retirement queued successfully'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

export { router as creditRoutes };