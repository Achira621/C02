import { v4 as uuidv4 } from 'uuid';
import { SubscriptionPlan, SubscriptionStatus } from '@co2-marketplace/shared';

export interface Subscription {
  id: string;
  userId: string;
  planType: SubscriptionPlan;
  monthlyOffset: number;
  status: SubscriptionStatus;
  nextBillingDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSubscriptionRequest {
  userId: string;
  planType: SubscriptionPlan;
  monthlyOffset: number;
}

export interface SubscriptionRepository {
  create(subscription: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>): Promise<Subscription>;
  findById(id: string): Promise<Subscription | null>;
  findByUserId(userId: string): Promise<Subscription[]>;
  update(id: string, data: Partial<Subscription>): Promise<Subscription>;
  delete(id: string): Promise<void>;
}

export interface CreditRepository {
  findByOwnerId(ownerId: string): Promise<any[]>;
}

export interface MarketplaceService {
  purchaseCredit(request: { listingId: string; buyerId: string; quantity: number }): Promise<any>;
}

export interface CreditService {
  retireCredits(request: { creditId: string; amount: number; reason: string }): Promise<void>;
}

export class SubscriptionService {
  constructor(
    private subscriptionRepository: SubscriptionRepository,
    private creditRepository: CreditRepository,
    private marketplaceService: MarketplaceService,
    private creditService: CreditService
  ) {}

  async createSubscription(request: CreateSubscriptionRequest): Promise<Subscription> {
    // Validate request
    if (request.monthlyOffset <= 0) {
      throw new Error('Monthly offset must be greater than 0');
    }

    // Check if user already has active subscription
    const existingSubscriptions = await this.subscriptionRepository.findByUserId(request.userId);
    const activeSubscription = existingSubscriptions.find(sub => sub.status === SubscriptionStatus.ACTIVE);
    if (activeSubscription) {
      throw new Error('User already has an active subscription');
    }

    // Calculate next billing date (30 days from now)
    const nextBillingDate = new Date();
    nextBillingDate.setDate(nextBillingDate.getDate() + 30);

    // Create subscription
    const subscription: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'> = {
      userId: request.userId,
      planType: request.planType,
      monthlyOffset: request.monthlyOffset,
      status: SubscriptionStatus.ACTIVE,
      nextBillingDate
    };

    return await this.subscriptionRepository.create(subscription);
  }

  async processSubscriptionBilling(subscriptionId: string): Promise<void> {
    // Get subscription
    const subscription = await this.subscriptionRepository.findById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Validate subscription is active
    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new Error('Subscription is not active');
    }

    try {
      // Find available credits in marketplace
      // This is a simplified approach - in reality, you'd want more sophisticated matching
      const availableCredits = await this.findAvailableCredits(subscription.monthlyOffset);
      
      if (availableCredits.length === 0) {
        throw new Error('No available credits found for subscription billing');
      }

      // Purchase and retire credits
      for (const credit of availableCredits) {
        // Find listing for this credit
        const listing = await this.findListingForCredit(credit.id);
        if (listing) {
          // Purchase credit
          await this.marketplaceService.purchaseCredit({
            listingId: listing.id,
            buyerId: subscription.userId,
            quantity: Math.min(credit.amount, subscription.monthlyOffset)
          });

          // Retire credit
          await this.creditService.retireCredits({
            creditId: credit.id,
            amount: Math.min(credit.amount, subscription.monthlyOffset),
            reason: `Subscription billing - ${subscription.planType} plan`
          });
        }
      }

      // Update next billing date
      const nextBillingDate = new Date(subscription.nextBillingDate || new Date());
      nextBillingDate.setDate(nextBillingDate.getDate() + 30);

      await this.subscriptionRepository.update(subscriptionId, {
        nextBillingDate
      });

    } catch (error) {
      // Log error and potentially mark subscription as failed
      console.error(`Failed to process subscription billing for ${subscriptionId}:`, error);
      throw error;
    }
  }

  async cancelSubscription(subscriptionId: string, userId: string): Promise<void> {
    // Get subscription
    const subscription = await this.subscriptionRepository.findById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Validate ownership
    if (subscription.userId !== userId) {
      throw new Error('Not authorized to cancel this subscription');
    }

    // Update subscription status
    await this.subscriptionRepository.update(subscriptionId, {
      status: SubscriptionStatus.CANCELLED
    });
  }

  async getUserSubscriptions(userId: string): Promise<Subscription[]> {
    return await this.subscriptionRepository.findByUserId(userId);
  }

  async getSubscriptionDetails(subscriptionId: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }
    return subscription;
  }

  // Helper methods (simplified - in reality these would be more complex)
  private async findAvailableCredits(requiredAmount: number): Promise<any[]> {
    // This is a simplified implementation
    // In reality, you'd query the marketplace for available listings
    // that match the required amount and other criteria
    return [];
  }

  private async findListingForCredit(creditId: string): Promise<any> {
    // This would query the marketplace repository for active listings
    // of the specified credit
    return null;
  }

  // Method to handle subscription plan upgrades/downgrades
  async updateSubscriptionPlan(subscriptionId: string, userId: string, newPlan: SubscriptionPlan, newMonthlyOffset: number): Promise<Subscription> {
    // Get subscription
    const subscription = await this.subscriptionRepository.findById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Validate ownership
    if (subscription.userId !== userId) {
      throw new Error('Not authorized to update this subscription');
    }

    // Validate new monthly offset
    if (newMonthlyOffset <= 0) {
      throw new Error('Monthly offset must be greater than 0');
    }

    // Update subscription
    return await this.subscriptionRepository.update(subscriptionId, {
      planType: newPlan,
      monthlyOffset: newMonthlyOffset
    });
  }

  // Method to get subscription analytics
  async getSubscriptionAnalytics(userId: string): Promise<{
    totalSubscriptions: number;
    activeSubscriptions: number;
    totalMonthlyOffset: number;
    nextBillingDate?: Date;
  }> {
    const subscriptions = await this.subscriptionRepository.findByUserId(userId);
    const activeSubscriptions = subscriptions.filter(sub => sub.status === SubscriptionStatus.ACTIVE);
    
    return {
      totalSubscriptions: subscriptions.length,
      activeSubscriptions: activeSubscriptions.length,
      totalMonthlyOffset: activeSubscriptions.reduce((sum, sub) => sum + sub.monthlyOffset, 0),
      nextBillingDate: activeSubscriptions.length > 0 
        ? activeSubscriptions.reduce((earliest, sub) => 
            !earliest || (sub.nextBillingDate && sub.nextBillingDate < earliest) 
              ? sub.nextBillingDate 
              : earliest, 
            activeSubscriptions[0]?.nextBillingDate
          )
        : undefined
    };
  }
}