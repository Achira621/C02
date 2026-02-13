import { v4 as uuidv4 } from 'uuid';

export interface CreditPool {
  id: string;
  name: string;
  description?: string;
  minimumContribution: number;
  totalCredits: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PoolContribution {
  id: string;
  poolId: string;
  creditId: string;
  contributorId: string;
  amount: number;
  contributedAt: Date;
}

export interface CreatePoolRequest {
  name: string;
  description?: string;
  minimumContribution: number;
}

export interface ContributeToPoolRequest {
  poolId: string;
  creditId: string;
  contributorId: string;
  amount: number;
}

export interface PoolRepository {
  createPool(pool: Omit<CreditPool, 'id' | 'createdAt' | 'updatedAt' | 'totalCredits'>): Promise<CreditPool>;
  getPoolById(id: string): Promise<CreditPool | null>;
  getActivePools(): Promise<CreditPool[]>;
  updatePool(id: string, data: Partial<CreditPool>): Promise<CreditPool>;
  deletePool(id: string): Promise<void>;
}

export interface PoolContributionRepository {
  createContribution(contribution: Omit<PoolContribution, 'id' | 'contributedAt'>): Promise<PoolContribution>;
  getContributionsByPool(poolId: string): Promise<PoolContribution[]>;
  getContributionsByContributor(contributorId: string): Promise<PoolContribution[]>;
  deleteContribution(id: string): Promise<void>;
}

export interface CreditRepository {
  findById(id: string): Promise<any>;
  update(id: string, data: any): Promise<any>;
}

export class PoolingService {
  constructor(
    private poolRepository: PoolRepository,
    private contributionRepository: PoolContributionRepository,
    private creditRepository: CreditRepository
  ) {}

  async createPool(request: CreatePoolRequest): Promise<CreditPool> {
    // Validate request
    if (!request.name || request.name.trim() === '') {
      throw new Error('Pool name is required');
    }

    if (request.minimumContribution <= 0) {
      throw new Error('Minimum contribution must be greater than 0');
    }

    // Create pool
    const pool: Omit<CreditPool, 'id' | 'createdAt' | 'updatedAt' | 'totalCredits'> = {
      name: request.name,
      description: request.description,
      minimumContribution: request.minimumContribution,
      isActive: true
    };

    return await this.poolRepository.createPool(pool);
  }

  async contributeToPool(request: ContributeToPoolRequest): Promise<PoolContribution> {
    // Get pool
    const pool = await this.poolRepository.getPoolById(request.poolId);
    if (!pool) {
      throw new Error('Pool not found');
    }

    // Validate pool is active
    if (!pool.isActive) {
      throw new Error('Pool is not active');
    }

    // Validate minimum contribution
    if (request.amount < pool.minimumContribution) {
      throw new Error(`Contribution must be at least ${pool.minimumContribution} credits`);
    }

    // Get credit and validate ownership
    const credit = await this.creditRepository.findById(request.creditId);
    if (!credit) {
      throw new Error('Credit not found');
    }

    if (credit.ownerId !== request.contributorId) {
      throw new Error('Not authorized to contribute this credit');
    }

    if (credit.amount < request.amount) {
      throw new Error('Insufficient credit amount');
    }

    // Create contribution
    const contribution: Omit<PoolContribution, 'id' | 'contributedAt'> = {
      poolId: request.poolId,
      creditId: request.creditId,
      contributorId: request.contributorId,
      amount: request.amount
    };

    const createdContribution = await this.contributionRepository.createContribution(contribution);

    // Update pool total credits
    const contributions = await this.contributionRepository.getContributionsByPool(request.poolId);
    const totalCredits = contributions.reduce((sum, contrib) => sum + contrib.amount, 0);

    await this.poolRepository.updatePool(request.poolId, {
      totalCredits
    });

    return createdContribution;
  }

  async withdrawFromPool(contributionId: string, contributorId: string): Promise<void> {
    // Get contribution
    const contributions = await this.contributionRepository.getContributionsByContributor(contributorId);
    const contribution = contributions.find(c => c.id === contributionId);
    if (!contribution) {
      throw new Error('Contribution not found');
    }

    // Validate ownership
    if (contribution.contributorId !== contributorId) {
      throw new Error('Not authorized to withdraw this contribution');
    }

    // Delete contribution
    await this.contributionRepository.deleteContribution(contributionId);

    // Update pool total credits
    const pool = await this.poolRepository.getPoolById(contribution.poolId);
    if (pool) {
      const remainingContributions = await this.contributionRepository.getContributionsByPool(contribution.poolId);
      const totalCredits = remainingContributions.reduce((sum, contrib) => sum + contrib.amount, 0);

      await this.poolRepository.updatePool(contribution.poolId, {
        totalCredits
      });
    }

    // Return credit to contributor (this would typically involve updating credit ownership)
    await this.creditRepository.update(contribution.creditId, {
      ownerId: contributorId,
      status: 'AVAILABLE'
    });
  }

  async getActivePools(): Promise<CreditPool[]> {
    return await this.poolRepository.getActivePools();
  }

  async getPoolDetails(poolId: string): Promise<{
    pool: CreditPool;
    contributions: PoolContribution[];
  }> {
    const pool = await this.poolRepository.getPoolById(poolId);
    if (!pool) {
      throw new Error('Pool not found');
    }

    const contributions = await this.contributionRepository.getContributionsByPool(poolId);

    return {
      pool,
      contributions
    };
  }

  async getContributorPools(contributorId: string): Promise<PoolContribution[]> {
    return await this.contributionRepository.getContributionsByContributor(contributorId);
  }

  async updatePool(poolId: string, data: { name?: string; description?: string; minimumContribution?: number; isActive?: boolean }): Promise<CreditPool> {
    const pool = await this.poolRepository.getPoolById(poolId);
    if (!pool) {
      throw new Error('Pool not found');
    }

    // Validate minimum contribution if being updated
    if (data.minimumContribution !== undefined && data.minimumContribution <= 0) {
      throw new Error('Minimum contribution must be greater than 0');
    }

    return await this.poolRepository.updatePool(poolId, data);
  }

  async deletePool(poolId: string): Promise<void> {
    const pool = await this.poolRepository.getPoolById(poolId);
    if (!pool) {
      throw new Error('Pool not found');
    }

    // Check if pool has contributions
    const contributions = await this.contributionRepository.getContributionsByPool(poolId);
    if (contributions.length > 0) {
      throw new Error('Cannot delete pool with existing contributions');
    }

    await this.poolRepository.deletePool(poolId);
  }
}