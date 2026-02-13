import { v4 as uuidv4 } from 'uuid';
import { OrderStatus } from '@co2-marketplace/shared';

export interface MarketplaceListing {
  id: string;
  creditId: string;
  sellerId: string;
  pricePerUnit: number;
  quantityAvailable: number;
  listedAt: Date;
  isActive: boolean;
}

export interface Order {
  id: string;
  listingId: string;
  buyerId: string;
  creditId: string;
  quantity: number;
  totalPrice: number;
  status: OrderStatus;
  purchaseTxHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateListingRequest {
  creditId: string;
  sellerId: string;
  pricePerUnit: number;
  quantity: number;
}

export interface PurchaseRequest {
  listingId: string;
  buyerId: string;
  quantity: number;
}

export interface MarketplaceRepository {
  // Listings
  createListing(listing: Omit<MarketplaceListing, 'id' | 'listedAt'>): Promise<MarketplaceListing>;
  getListingById(id: string): Promise<MarketplaceListing | null>;
  getListingsBySeller(sellerId: string): Promise<MarketplaceListing[]>;
  getActiveListings(): Promise<MarketplaceListing[]>;
  updateListing(id: string, data: Partial<MarketplaceListing>): Promise<MarketplaceListing>;
  deleteListing(id: string): Promise<void>;
  
  // Orders
  createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order>;
  getOrderById(id: string): Promise<Order | null>;
  getOrdersByBuyer(buyerId: string): Promise<Order[]>;
  getOrdersBySeller(sellerId: string): Promise<Order[]>;
  updateOrder(id: string, data: Partial<Order>): Promise<Order>;
}

export interface CreditRepository {
  findById(id: string): Promise<any>;
  update(id: string, data: any): Promise<any>;
}

export interface JobQueue {
  enqueue(job: { type: string; data: any }): Promise<void>;
}

export class MarketplaceService {
  constructor(
    private marketplaceRepository: MarketplaceRepository,
    private creditRepository: CreditRepository,
    private jobQueue: JobQueue
  ) {}

  async listCredit(request: CreateListingRequest): Promise<MarketplaceListing> {
    // Validate request
    if (request.pricePerUnit <= 0) {
      throw new Error('Price per unit must be greater than 0');
    }

    if (request.quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    // Get credit and validate ownership
    const credit = await this.creditRepository.findById(request.creditId);
    if (!credit) {
      throw new Error('Credit not found');
    }

    if (credit.ownerId !== request.sellerId) {
      throw new Error('Not authorized to list this credit');
    }

    if (credit.amount < request.quantity) {
      throw new Error('Insufficient credit amount for listing');
    }

    // Check if credit is already listed
    const existingListings = await this.marketplaceRepository.getListingsBySeller(request.sellerId);
    const alreadyListed = existingListings.find(listing => listing.creditId === request.creditId && listing.isActive);
    if (alreadyListed) {
      throw new Error('Credit is already listed for sale');
    }

    // Create listing
    const listing: Omit<MarketplaceListing, 'id' | 'listedAt'> = {
      creditId: request.creditId,
      sellerId: request.sellerId,
      pricePerUnit: request.pricePerUnit,
      quantityAvailable: request.quantity,
      isActive: true
    };

    const createdListing = await this.marketplaceRepository.createListing(listing);

    // Update credit status to LISTED
    await this.creditRepository.update(request.creditId, { status: 'LISTED' });

    return createdListing;
  }

  async purchaseCredit(request: PurchaseRequest): Promise<Order> {
    // Get listing
    const listing = await this.marketplaceRepository.getListingById(request.listingId);
    if (!listing) {
      throw new Error('Listing not found');
    }

    // Validate listing
    if (!listing.isActive) {
      throw new Error('Listing is not active');
    }

    if (listing.quantityAvailable < request.quantity) {
      throw new Error('Insufficient quantity available');
    }

    // Calculate total price
    const totalPrice = listing.pricePerUnit * request.quantity;

    // Create order
    const order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'> = {
      listingId: request.listingId,
      buyerId: request.buyerId,
      creditId: listing.creditId,
      quantity: request.quantity,
      totalPrice,
      status: OrderStatus.PENDING
    };

    const createdOrder = await this.marketplaceRepository.createOrder(order);

    // Queue purchase processing job
    await this.jobQueue.enqueue({
      type: 'PROCESS_PURCHASE',
      data: {
        orderId: createdOrder.id,
        listingId: request.listingId,
        buyerId: request.buyerId,
        quantity: request.quantity,
        totalPrice
      }
    });

    return createdOrder;
  }

  async cancelListing(listingId: string, sellerId: string): Promise<void> {
    // Get listing
    const listing = await this.marketplaceRepository.getListingById(listingId);
    if (!listing) {
      throw new Error('Listing not found');
    }

    // Validate ownership
    if (listing.sellerId !== sellerId) {
      throw new Error('Not authorized to cancel this listing');
    }

    // Update listing status
    await this.marketplaceRepository.updateListing(listingId, {
      isActive: false
    });

    // Update credit status back to AVAILABLE
    await this.creditRepository.update(listing.creditId, { status: 'AVAILABLE' });
  }

  async getActiveListings(): Promise<MarketplaceListing[]> {
    return await this.marketplaceRepository.getActiveListings();
  }

  async getListingsBySeller(sellerId: string): Promise<MarketplaceListing[]> {
    return await this.marketplaceRepository.getListingsBySeller(sellerId);
  }

  async getOrdersByBuyer(buyerId: string): Promise<Order[]> {
    return await this.marketplaceRepository.getOrdersByBuyer(buyerId);
  }

  async getOrdersBySeller(sellerId: string): Promise<Order[]> {
    return await this.marketplaceRepository.getOrdersBySeller(sellerId);
  }

  async getOrderDetails(orderId: string): Promise<Order> {
    const order = await this.marketplaceRepository.getOrderById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }
    return order;
  }

  // Internal method for processing purchases (called by job worker)
  async processPurchase(orderId: string): Promise<void> {
    const order = await this.marketplaceRepository.getOrderById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    const listing = await this.marketplaceRepository.getListingById(order.listingId);
    if (!listing) {
      throw new Error('Listing not found');
    }

    // Update order status to COMPLETED
    await this.marketplaceRepository.updateOrder(orderId, {
      status: OrderStatus.COMPLETED
    });

    // Update listing quantity
    const newQuantity = listing.quantityAvailable - order.quantity;
    const isActive = newQuantity > 0;

    await this.marketplaceRepository.updateListing(order.listingId, {
      quantityAvailable: newQuantity,
      isActive
    });

    // Update credit ownership
    await this.creditRepository.update(order.creditId, {
      ownerId: order.buyerId,
      status: isActive ? 'LISTED' : 'AVAILABLE'
    });
  }
}