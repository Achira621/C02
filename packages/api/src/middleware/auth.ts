import { Request, Response, NextFunction } from 'express';
import { AuthService } from '@co2-marketplace/domain';
import { UserRole, KycStatus } from '@co2-marketplace/shared';

// This would be initialized with your actual AuthService
let authService: AuthService;

export const initializeAuth = (service: AuthService) => {
  authService = service;
};

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        error: 'Access denied. No token provided.' 
      });
    }

    if (!authService) {
      return res.status(500).json({ 
        success: false,
        error: 'Auth service not initialized.' 
      });
    }

    const decoded = await authService.verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ 
      success: false,
      error: 'Invalid token.' 
    });
  }
};

export const roleMiddleware = (allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        error: 'Access denied. User not authenticated.' 
      });
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      return res.status(403).json({ 
        success: false,
        error: 'Access denied. Insufficient permissions.' 
      });
    }

    next();
  };
};

export const kycMiddleware = (requiredStatus: KycStatus) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!authService) {
        return res.status(500).json({ 
          success: false,
          error: 'Auth service not initialized.' 
        });
      }

      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Access denied. User not authenticated.'
        });
      }

      const user = await authService.getUserProfile(req.user.userId);
      if (!user) {
        return res.status(401).json({ 
          success: false,
          error: 'User not found.' 
        });
      }

      if (user.kycStatus !== requiredStatus) {
        return res.status(403).json({ 
          success: false,
          error: 'Access denied. KYC verification required.',
          kycStatus: user.kycStatus
        });
      }

      next();
    } catch (error) {
      res.status(500).json({ 
        success: false,
        error: 'Internal server error.' 
      });
    }
  };
};