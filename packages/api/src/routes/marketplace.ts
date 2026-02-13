import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { MarketplaceService } from '@co2-marketplace/domain';
import { authMiddleware, roleMiddleware } from '../middleware/auth';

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

// Browse marketplace listings (public)
router.get('/', async (req: Request, res: Response) => {
  try {
    const marketplaceService = new MarketplaceService(/* repositories, creditRepository, jobQueue */);
    const listings = await marketplaceService.getActiveListings();
    
    res.json({
      success: true,
      data: listings
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create listing (authenticated users)
router.post('/', [
  authMiddleware,
  body('creditId').notEmpty(),
  body('pricePerUnit').isFloat({ min: 0.01 }),
  body('quantity').isInt({ min: 1 })
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const { creditId, pricePerUnit, quantity } = req.body;
    const sellerId = req.user.userId;
    
    const marketplaceService = new MarketplaceService(/* repositories, creditRepository, jobQueue */);
    const listing = await marketplaceService.listCredit({
      creditId,
      sellerId,
      pricePerUnit,
      quantity
    });
    
    res.status(201).json({
      success: true,
      data: listing
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Purchase credits (BUYER role only)
router.post('/:id/purchase', [
  authMiddleware,
  roleMiddleware(['BUYER']),
  body('quantity').isInt({ min: 1 })
], handleValidationErrors, async (req: Request, res: Response) => {
  try {
    const listingId = req.params.id;
    const { quantity } = req.body;
    const buyerId = req.user.userId;
    
    const marketplaceService = new MarketplaceService(/* repositories, creditRepository, jobQueue */);
    const order = await marketplaceService.purchaseCredit({
      listingId,
      buyerId,
      quantity
    });
    
    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Cancel listing (seller only)
router.delete('/:id', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const listingId = req.params.id;
    const sellerId = req.user.userId;
    
    const marketplaceService = new MarketplaceService(/* repositories, creditRepository, jobQueue */);
    await marketplaceService.cancelListing(listingId, sellerId);
    
    res.json({
      success: true,
      message: 'Listing cancelled successfully'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Get user's listings
router.get('/my', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const sellerId = req.user.userId;
    
    const marketplaceService = new MarketplaceService(/* repositories, creditRepository, jobQueue */);
    const listings = await marketplaceService.getListingsBySeller(sellerId);
    
    res.json({
      success: true,
      data: listings
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get user's orders
router.get('/orders', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const userId = req.user.userId;
    
    const marketplaceService = new MarketplaceService(/* repositories, creditRepository, jobQueue */);
    
    // Get orders as buyer
    const buyerOrders = await marketplaceService.getOrdersByBuyer(userId);
    
    // Get orders as seller
    const sellerOrders = await marketplaceService.getOrdersBySeller(userId);
    
    res.json({
      success: true,
      data: {
        asBuyer: buyerOrders,
        asSeller: sellerOrders
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get order details
router.get('/orders/:id', [
  authMiddleware
], async (req: Request, res: Response) => {
  try {
    const orderId = req.params.id;
    
    const marketplaceService = new MarketplaceService(/* repositories, creditRepository, jobQueue */);
    const order = await marketplaceService.getOrderDetails(orderId);
    
    res.json({
      success: true,
      data: order
    });
  } catch (error: any) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

export { router as marketplaceRoutes };