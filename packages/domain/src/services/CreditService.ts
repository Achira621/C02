import { v4 as uuidv4 } from 'uuid';
import { CreditStatus } from '@co2-marketplace/shared';

export interface Credit {
  id: string;
  projectId: string;
  tokenId?: string;
  amount: number;
  status: CreditStatus;
  ownerId: string;
  mintTxHash?: string;
  mintedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MintCreditsRequest {
  projectId: string;
  amount: number;
  ownerId: string;
}

export interface TransferCreditsRequest {
  creditId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
}

export interface RetireCreditsRequest {
  creditId: string;
  amount: number;
  reason: string;
}

export interface CreditRepository {
  findById(id: string): Promise<Credit | null>;
  findByProjectId(projectId: string): Promise<Credit[]>;
  findByOwnerId(ownerId: string): Promise<Credit[]>;
  create(credit: Omit<Credit, 'id' | 'createdAt' | 'updatedAt'>): Promise<Credit>;
  update(id: string, data: Partial<Credit>): Promise<Credit>;
  delete(id: string): Promise<void>;
}

export interface BlockchainAdapter {
  mintCredits(to: string, projectId: string, amount: number, metadata: string): Promise<{ tokenId: string; txHash: string }>;
  transferCredits(from: string, to: string, tokenId: string, amount: number): Promise<string>;
  retireCredits(tokenId: string, amount: number, reason: string): Promise<string>;
  getTokenBalance(owner: string, tokenId: string): Promise<number>;
}

export interface JobQueue {
  enqueue(job: { type: string; data: any }): Promise<void>;
}

export class CreditService {
  constructor(
    private creditRepository: CreditRepository,
    private blockchainAdapter: BlockchainAdapter,
    private jobQueue: JobQueue
  ) {}

  async mintCredits(request: MintCreditsRequest): Promise<Credit> {
    // Validate request
    if (request.amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Create credit record
    const credit: Omit<Credit, 'id' | 'createdAt' | 'updatedAt'> = {
      projectId: request.projectId,
      amount: request.amount,
      status: CreditStatus.AVAILABLE,
      ownerId: request.ownerId
    };

    const createdCredit = await this.creditRepository.create(credit);

    // Queue minting job
    await this.jobQueue.enqueue({
      type: 'MINT_CREDITS',
      data: {
        creditId: createdCredit.id,
        projectId: request.projectId,
        amount: request.amount,
        ownerId: request.ownerId
      }
    });

    return createdCredit;
  }

  async transferCredits(request: TransferCreditsRequest): Promise<void> {
    // Get credit record
    const credit = await this.creditRepository.findById(request.creditId);
    if (!credit) {
      throw new Error('Credit not found');
    }

    // Validate ownership and amount
    if (credit.ownerId !== request.fromUserId) {
      throw new Error('Not authorized to transfer these credits');
    }

    if (credit.amount < request.amount) {
      throw new Error('Insufficient credit amount');
    }

    if (credit.status !== CreditStatus.AVAILABLE) {
      throw new Error('Credits are not available for transfer');
    }

    // Queue transfer job
    await this.jobQueue.enqueue({
      type: 'TRANSFER_CREDITS',
      data: {
        creditId: request.creditId,
        fromUserId: request.fromUserId,
        toUserId: request.toUserId,
        amount: request.amount,
        tokenId: credit.tokenId
      }
    });
  }

  async retireCredits(request: RetireCreditsRequest): Promise<void> {
    // Get credit record
    const credit = await this.creditRepository.findById(request.creditId);
    if (!credit) {
      throw new Error('Credit not found');
    }

    // Validate amount
    if (credit.amount < request.amount) {
      throw new Error('Insufficient credit amount');
    }

    if (credit.status !== CreditStatus.AVAILABLE) {
      throw new Error('Credits are not available for retirement');
    }

    // Queue retirement job
    await this.jobQueue.enqueue({
      type: 'RETIRE_CREDITS',
      data: {
        creditId: request.creditId,
        amount: request.amount,
        reason: request.reason,
        tokenId: credit.tokenId
      }
    });
  }

  async getCreditHistory(creditId: string): Promise<any[]> {
    const credit = await this.creditRepository.findById(creditId);
    if (!credit) {
      throw new Error('Credit not found');
    }

    // This would typically query an audit log or event store
    // For now, return basic credit info
    return [{
      creditId,
      projectId: credit.projectId,
      amount: credit.amount,
      status: credit.status,
      ownerId: credit.ownerId,
      createdAt: credit.createdAt,
      updatedAt: credit.updatedAt
    }];
  }

  async getAvailableCredits(ownerId: string): Promise<Credit[]> {
    const credits = await this.creditRepository.findByOwnerId(ownerId);
    return credits.filter(credit => credit.status === CreditStatus.AVAILABLE);
  }

  async getCreditBalance(ownerId: string): Promise<number> {
    const credits = await this.getAvailableCredits(ownerId);
    return credits.reduce((total, credit) => total + credit.amount, 0);
  }
}