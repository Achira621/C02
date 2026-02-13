import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { SubscriptionService } from '@co2-marketplace/domain';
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

// Create subscription
router.post('/', [
  authMiddleware,
  body('planType').isIn(['BASIC', 'PREMIUM', 'ENTERPRISE']),
  body('monthlyOffset').isInt({ min: 1 })
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const { planType, monthlyOffset } = req.body;
    const userId = req.user.userId;
    
    const subscriptionService = new SubscriptionService(/* repositories, services */);
    const subscription = await subscriptionService.createSubscription({
      userId,
      planType,
      monthlyOffset
    });
    
    res.status(201).json({
      success: true,
      data: subscription
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Get user's subscriptions
router.get('/', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const userId = req.user.userId;
    
    const subscriptionService = new SubscriptionService(/* repositories, services */);
    const subscriptions = await subscriptionService.getUserSubscriptions(userId);
    
    res.json({
      success: true,
      data: subscriptions
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get subscription details
router.get('/:id', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const subscriptionId = req.params.id;
    
    const subscriptionService = new SubscriptionService(/* repositories, services */);
    const subscription = await subscriptionService.getSubscriptionDetails(subscriptionId);
    
    res.json({
      success: true,
      data: subscription
    });
  } catch (error: any) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Cancel subscription
router.delete('/:id', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const subscriptionId = req.params.id;
    const userId = req.user.userId;
    
    const subscriptionService = new SubscriptionService(/* repositories, services */);
    await subscriptionService.cancelSubscription(subscriptionId, userId);
    
    res.json({
      success: true,
      message: 'Subscription cancelled successfully'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Update subscription plan
router.put('/:id', [
  authMiddleware,
  body('planType').isIn(['BASIC', 'PREMIUM', 'ENTERPRISE']),
  body('monthlyOffset').isInt({ min: 1 })
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const subscriptionId = req.params.id;
    const { planType, monthlyOffset } = req.body;
    const userId = req.user.userId;
    
    const subscriptionService = new SubscriptionService(/* repositories, services */);
    const subscription = await subscriptionService.updateSubscriptionPlan(
      subscriptionId,
      userId,
      planType,
      monthlyOffset
    );
    
    res.json({
      success: true,
      data: subscription
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Get subscription analytics
router.get('/analytics', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const userId = req.user.userId;
    
    const subscriptionService = new SubscriptionService(/* repositories, services */);
    const analytics = await subscriptionService.getSubscriptionAnalytics(userId);
    
    res.json({
      success: true,
      data: analytics
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export { router as subscriptionRoutes };