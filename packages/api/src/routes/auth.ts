import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { AuthService } from '@co2-marketplace/domain';
import { UserRepository } from '@co2-marketplace/database';

const router = Router();

// Initialize services
const userRepository = new UserRepository();
const authService = new AuthService(userRepository, process.env.JWT_SECRET || 'fallback-secret');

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

// Register endpoint
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['MSME', 'VALIDATOR', 'BUYER', 'ADMIN'])
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const { email, password, role, walletAddress } = req.body;
    
    const result = await authService.register({ email, password, role, walletAddress });
    
    res.status(201).json({
      success: true,
      data: result
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Login endpoint
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    const result = await authService.login({ email, password });
    
    res.json({
      success: true,
      data: result
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: error.message
    });
  }
});

// Refresh token endpoint
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    
    const token = await authService.refreshToken(userId);
    
    res.json({
      success: true,
      data: { token }
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: error.message
    });
  }
});

export { router as authRoutes };