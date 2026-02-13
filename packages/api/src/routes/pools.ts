import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { PoolingService } from '@co2-marketplace/domain';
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

// List pools (public)
router.get('/', async (req: Request, res: Response) => {
  try {
    const poolingService = new PoolingService(/* repositories */);
    const pools = await poolingService.getActivePools();
    
    res.json({
      success: true,
      data: pools
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create pool (authenticated users)
router.post('/', [
  authMiddleware,
  body('name').notEmpty().trim(),
  body('minimumContribution').isInt({ min: 1 })
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const { name, description, minimumContribution } = req.body;
    
    const poolingService = new PoolingService(/* repositories */);
    const pool = await poolingService.createPool({
      name,
      description,
      minimumContribution
    });
    
    res.status(201).json({
      success: true,
      data: pool
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Contribute to pool
router.post('/:id/contribute', [
  authMiddleware,
  body('creditId').notEmpty(),
  body('amount').isInt({ min: 1 })
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const poolId = req.params.id;
    const { creditId, amount } = req.body;
    const contributorId = req.user.userId;
    
    const poolingService = new PoolingService(/* repositories */);
    const contribution = await poolingService.contributeToPool({
      poolId,
      creditId,
      contributorId,
      amount
    });
    
    res.status(201).json({
      success: true,
      data: contribution
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Withdraw from pool
router.delete('/contributions/:id', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const contributionId = req.params.id;
    const contributorId = req.user.userId;
    
    const poolingService = new PoolingService(/* repositories */);
    await poolingService.withdrawFromPool(contributionId, contributorId);
    
    res.json({
      success: true,
      message: 'Contribution withdrawn successfully'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Get pool details
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const poolId = req.params.id;
    
    const poolingService = new PoolingService(/* repositories */);
    const details = await poolingService.getPoolDetails(poolId);
    
    res.json({
      success: true,
      data: details
    });
  } catch (error: any) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Get user's pool contributions
router.get('/my', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const contributorId = req.user.userId;
    
    const poolingService = new PoolingService(/* repositories */);
    const contributions = await poolingService.getContributorPools(contributorId);
    
    res.json({
      success: true,
      data: contributions
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export { router as poolRoutes };