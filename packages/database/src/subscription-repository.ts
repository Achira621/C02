import { SubscriptionStatus, SubscriptionPlan } from '@co2-marketplace/shared';
import {
  SubscriptionRepository as ISubscriptionRepository,
  Subscription,
} from '@co2-marketplace/domain';
import { prisma } from './prisma';

function mapSubscription(row: any): Subscription {
  return {
    id: row.id,
    userId: row.userId,
    planType: row.planType as SubscriptionPlan,
    monthlyOffset: row.monthlyOffset,
    status: row.status as SubscriptionStatus,
    nextBillingDate: row.nextBillingDate ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class SubscriptionRepository implements ISubscriptionRepository {
  async create(subscription: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>): Promise<Subscription> {
    const created = await prisma.subscription.create({
      data: {
        userId: subscription.userId,
        planType: subscription.planType as any,
        monthlyOffset: subscription.monthlyOffset,
        status: subscription.status as any,
        nextBillingDate: subscription.nextBillingDate ?? null,
      },
    });
    return mapSubscription(created);
  }

  async findById(id: string): Promise<Subscription | null> {
    const sub = await prisma.subscription.findUnique({ where: { id } });
    return sub ? mapSubscription(sub) : null;
  }

  async findByUserId(userId: string): Promise<Subscription[]> {
    const subs = await prisma.subscription.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return subs.map(mapSubscription);
  }

  async update(id: string, data: Partial<Subscription>): Promise<Subscription> {
    const updated = await prisma.subscription.update({
      where: { id },
      data: {
        ...(data.planType !== undefined && { planType: data.planType as any }),
        ...(data.monthlyOffset !== undefined && { monthlyOffset: data.monthlyOffset }),
        ...(data.status !== undefined && { status: data.status as any }),
        ...(data.nextBillingDate !== undefined && { nextBillingDate: data.nextBillingDate ?? null }),
      },
    });
    return mapSubscription(updated);
  }

  async delete(id: string): Promise<void> {
    await prisma.subscription.delete({ where: { id } });
  }
}
