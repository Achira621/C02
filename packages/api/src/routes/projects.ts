import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { UserRole } from '@co2-marketplace/shared';
import { authMiddleware, roleMiddleware } from '../middleware/auth';
import { projectService, projectRepository } from '../container';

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

// List projects (authenticated)
router.get('/', [authMiddleware], async (req: Request, res: Response) => {
  try {
    const user = req.user!;
    const projects =
      user.role === UserRole.MSME
        ? await projectService.getProjectsByMsme(user.userId)
        : await projectRepository.findAll();
    res.json({
      success: true,
      data: projects
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get pending projects (Validator only)
router.get('/pending', [
  authMiddleware,
  roleMiddleware([UserRole.VALIDATOR, UserRole.ADMIN])
], async (req: Request, res: Response) => {
  try {
    const projects = await projectService.getPendingProjects();
    res.json({
      success: true,
      data: projects
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get user's projects (MSME only)
router.get('/my', [
  authMiddleware,
  roleMiddleware([UserRole.MSME])
], async (req: Request, res: Response) => {
  try {
    const msmeId = req.user!.userId;
    const projects = await projectService.getProjectsByMsme(msmeId);
    res.json({
      success: true,
      data: projects
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create project (MSME only)
router.post('/', [
  authMiddleware,
  roleMiddleware([UserRole.MSME]),
  body('title').notEmpty().trim(),
  body('description').notEmpty().trim(),
  body('methodology').notEmpty().trim(),
  body('estimatedCredits').isInt({ min: 1 })
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const { title, description, methodology, estimatedCredits, documents } = req.body;
    const msmeId = req.user!.userId;
    const project = await projectService.createProject({
      msmeId,
      title,
      description,
      methodology,
      estimatedCredits: Number(estimatedCredits),
      documents: documents || []
    });
    res.status(201).json({
      success: true,
      data: project
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Submit project for validation (MSME only)
router.post('/:id/submit', [
  authMiddleware,
  roleMiddleware([UserRole.MSME])
], async (req: Request, res: Response) => {
  try {
    const projectId = req.params.id;
    const msmeId = req.user!.userId;
    const project = await projectService.submitProject({ projectId, msmeId });
    res.json({
      success: true,
      data: project
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Approve project (Validator only)
router.post('/:id/approve', [
  authMiddleware,
  roleMiddleware([UserRole.VALIDATOR]),
  body('comments').optional().trim()
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const projectId = req.params.id;
    const validatorId = req.user!.userId;
    const { comments } = req.body;
    const project = await projectService.approveProject({
      projectId,
      validatorId,
      status: 'APPROVED',
      comments
    });
    res.json({
      success: true,
      data: project
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Reject project (Validator only)
router.post('/:id/reject', [
  authMiddleware,
  roleMiddleware([UserRole.VALIDATOR]),
  body('comments').optional().trim()
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const projectId = req.params.id;
    const validatorId = req.user!.userId;
    const { comments } = req.body;
    const project = await projectService.rejectProject({
      projectId,
      validatorId,
      status: 'REJECTED',
      comments
    });
    res.json({
      success: true,
      data: project
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Get project details
router.get('/:id', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const projectId = req.params.id;
    const details = await projectService.getProjectDetails(projectId);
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

export { router as projectRoutes };