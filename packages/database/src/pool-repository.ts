import {
  PoolRepository as IPoolRepository,
  PoolContributionRepository as IPoolContributionRepository,
  CreditPool,
  PoolContribution,
} from '@co2-marketplace/domain';
import { prisma } from './prisma';

function mapPool(row: any): CreditPool {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? undefined,
    minimumContribution: row.minimumContribution,
    totalCredits: row.totalCredits,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapContribution(row: any): PoolContribution {
  return {
    id: row.id,
    poolId: row.poolId,
    creditId: row.creditId,
    contributorId: row.contributorId,
    amount: row.amount,
    contributedAt: row.contributedAt,
  };
}

export class PoolRepository implements IPoolRepository {
  async createPool(pool: Omit<CreditPool, 'id' | 'createdAt' | 'updatedAt' | 'totalCredits'>): Promise<CreditPool> {
    const created = await prisma.creditPool.create({
      data: {
        name: pool.name,
        description: pool.description ?? null,
        minimumContribution: pool.minimumContribution,
        isActive: pool.isActive,
      },
    });
    return mapPool(created);
  }

  async getPoolById(id: string): Promise<CreditPool | null> {
    const pool = await prisma.creditPool.findUnique({ where: { id } });
    return pool ? mapPool(pool) : null;
  }

  async getActivePools(): Promise<CreditPool[]> {
    const pools = await prisma.creditPool.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    return pools.map(mapPool);
  }

  async updatePool(id: string, data: Partial<CreditPool>): Promise<CreditPool> {
    const updated = await prisma.creditPool.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description ?? null }),
        ...(data.minimumContribution !== undefined && { minimumContribution: data.minimumContribution }),
        ...(data.totalCredits !== undefined && { totalCredits: data.totalCredits }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });
    return mapPool(updated);
  }

  async deletePool(id: string): Promise<void> {
    await prisma.creditPool.delete({ where: { id } });
  }
}

export class PoolContributionRepository implements IPoolContributionRepository {
  async createContribution(contribution: Omit<PoolContribution, 'id' | 'contributedAt'>): Promise<PoolContribution> {
    const created = await prisma.poolContribution.create({
      data: {
        poolId: contribution.poolId,
        creditId: contribution.creditId,
        contributorId: contribution.contributorId,
        amount: contribution.amount,
      },
    });
    return mapContribution(created);
  }

  async getContributionsByPool(poolId: string): Promise<PoolContribution[]> {
    const rows = await prisma.poolContribution.findMany({
      where: { poolId },
      orderBy: { contributedAt: 'desc' },
    });
    return rows.map(mapContribution);
  }

  async getContributionsByContributor(contributorId: string): Promise<PoolContribution[]> {
    const rows = await prisma.poolContribution.findMany({
      where: { contributorId },
      orderBy: { contributedAt: 'desc' },
    });
    return rows.map(mapContribution);
  }

  async deleteContribution(id: string): Promise<void> {
    await prisma.poolContribution.delete({ where: { id } });
  }
}
