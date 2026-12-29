import { Router, Request, Response } from 'express';
import { body } from 'express-validator';
import { prisma } from '@co2-marketplace/database';
import { UserRole } from '@co2-marketplace/shared';
import { authMiddleware, roleMiddleware } from '../middleware/auth';

const router = Router();

// View audit logs (ADMIN only)
router.get('/audit-logs', [
  authMiddleware,
  roleMiddleware([UserRole.ADMIN])
], async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 50, userId, action, entityType } = req.query;
    const where: any = {};
    if (userId) where.userId = userId;
    if (action) where.action = { contains: action as string, mode: 'insensitive' };
    if (entityType) where.entityType = entityType;

    const auditLogs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: { timestamp: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    });

    const total = await prisma.auditLog.count({ where });

    res.json({
      success: true,
      data: {
        auditLogs,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all users (ADMIN only)
router.get('/users', [
  authMiddleware,
  roleMiddleware([UserRole.ADMIN])
], async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 50, role, kycStatus } = req.query;
    const where: any = {};
    if (role) where.role = role;
    if (kycStatus) where.kycStatus = kycStatus;

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        role: true,
        kycStatus: true,
        walletAddress: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            submittedProjects: true,
            ownedCredits: true,
            orders: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    });

    const total = await prisma.user.count({ where });

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update user KYC status (ADMIN only)
router.put('/users/:id/kyc', [
  authMiddleware,
  roleMiddleware([UserRole.ADMIN]),
  body('kycStatus').isIn(['PENDING', 'APPROVED', 'REJECTED'])
], async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const { kycStatus } = req.body;

    const existing = await prisma.user.findUnique({ where: { id: userId } });

    const user = await prisma.user.update({
      where: { id: userId },
      data: { kycStatus },
      select: {
        id: true,
        email: true,
        role: true,
        kycStatus: true,
        updatedAt: true
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        action: 'UPDATE_KYC_STATUS',
        entityType: 'User',
        entityId: userId,
        metadata: {
          oldKycStatus: existing?.kycStatus,
          newKycStatus: kycStatus
        }
      }
    });

    res.json({
      success: true,
      data: user
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Get system statistics (ADMIN only)
router.get('/stats', [
  authMiddleware,
  roleMiddleware([UserRole.ADMIN])
], async (req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      totalProjects,
      totalCredits,
      totalListings,
      totalOrders,
      activeSubscriptions
    ] = await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.carbonCredit.count(),
      prisma.marketplaceListing.count({ where: { isActive: true } }),
      prisma.order.count(),
      prisma.subscription.count({ where: { status: 'ACTIVE' } })
    ]);

    const usersByRole = await prisma.user.groupBy({
      by: ['role'],
      _count: { role: true }
    });

    const projectsByStatus = await prisma.project.groupBy({
      by: ['status'],
      _count: { status: true }
    });

    const creditsByStatus = await prisma.carbonCredit.groupBy({
      by: ['status'],
      _count: { status: true }
    });

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalProjects,
          totalCredits,
          totalListings,
          totalOrders,
          activeSubscriptions
        },
        breakdowns: {
          usersByRole,
          projectsByStatus,
          creditsByStatus
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export { router as adminRoutes };