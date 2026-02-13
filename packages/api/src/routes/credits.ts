import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { CreditService } from '@co2-marketplace/domain';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Validation middleware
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
    const userId = req.user.userId;
    
    const creditService = new CreditService(/* repositories, blockchainAdapter, jobQueue */);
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
    
    const creditService = new CreditService(/* repositories, blockchainAdapter, jobQueue */);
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
    
    const creditService = new CreditService(/* repositories, blockchainAdapter, jobQueue */);
    await creditService.retireCredits({ creditId, amount, reason });
    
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

// Get credit balance
router.get('/balance', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const userId = req.user.userId;
    
    const creditService = new CreditService(/* repositories, blockchainAdapter, jobQueue */);
    const balance = await creditService.getCreditBalance(userId);
    
    res.json({
      success: true,
      data: { balance }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export { router as creditRoutes };