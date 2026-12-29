import { Queue } from 'bullmq';
import {
  UserRepository,
  ProjectRepository,
  DocumentRepository,
  ValidationRepository,
  CreditRepository,
  MarketplaceRepository,
  PoolRepository,
  PoolContributionRepository,
  SubscriptionRepository,
} from '@co2-marketplace/database';
import {
  AuthService,
  ProjectService,
  CreditService,
  MarketplaceService,
  PoolingService,
  SubscriptionService,
  StorageAdapter as IStorageAdapter,
  BlockchainAdapter as IBlockchainAdapter,
  JobQueue as IJobQueue,
} from '@co2-marketplace/domain';
import { StorageAdapter as PinataStorageAdapter } from '@co2-marketplace/storage';
import { BlockchainAdapter as EthersBlockchainAdapter } from '@co2-marketplace/blockchain';
import { initializeAuth } from './middleware/auth';

// Repositories (PostgreSQL via Prisma)
export const userRepository = new UserRepository();
export const projectRepository = new ProjectRepository();
export const documentRepository = new DocumentRepository();
export const validationRepository = new ValidationRepository();
export const creditRepository = new CreditRepository();
export const marketplaceRepository = new MarketplaceRepository();
export const poolRepository = new PoolRepository();
export const poolContributionRepository = new PoolContributionRepository();
export const subscriptionRepository = new SubscriptionRepository();

// Storage Adapter (Pinata IPFS)
const pinataApiKey = process.env.PINATA_API_KEY || '';
const pinataSecretKey = process.env.PINATA_SECRET_KEY || '';
const ipfsGateway = process.env.IPFS_GATEWAY || 'https://gateway.pinata.cloud/ipfs/';
const pinataClient = new PinataStorageAdapter({
  pinataApiKey,
  pinataSecretKey,
  ipfsGateway,
});

export const storageAdapter: IStorageAdapter = {
  async uploadDocument(file: Buffer, filename: string): Promise<string> {
    if (!pinataApiKey || !pinataSecretKey) {
      throw new Error('Pinata storage not configured: set PINATA_API_KEY and PINATA_SECRET_KEY');
    }
    const result = await pinataClient.uploadDocument(file, {
      projectId: 'general',
      documentType: 'OTHER',
      fileName: filename,
      mimeType: 'application/octet-stream',
      uploadedBy: 'system',
      uploadedAt: new Date().toISOString(),
    });
    return result.ipfsHash;
  },
  async getDocument(hash: string): Promise<Buffer> {
    const res = await fetch(`${ipfsGateway}${hash}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch IPFS document ${hash}: ${res.statusText}`);
    }
    return Buffer.from(await res.arrayBuffer());
  },
};

// Blockchain Adapter (Polygon Mumbai / Ethers)
const rpcUrl = process.env.POLYGON_MUMBAI_RPC || 'https://rpc-mumbai.maticvigil.com';
const privateKey = process.env.PRIVATE_KEY || '';
const contractAddress = process.env.CONTRACT_ADDRESS || '';

const ethersAdapter =
  privateKey && contractAddress
    ? new EthersBlockchainAdapter({ rpcUrl, privateKey, contractAddress })
    : null;

export const blockchainAdapter: IBlockchainAdapter = {
  async mintCredits(to, projectId, amount, metadata) {
    if (!ethersAdapter) {
      throw new Error('Blockchain adapter not configured: set PRIVATE_KEY and CONTRACT_ADDRESS');
    }
    const result = await ethersAdapter.mintCredits(to, projectId, amount, metadata);
    return { tokenId: result.tokenId, txHash: result.transactionHash };
  },
  async transferCredits(from, to, tokenId, amount) {
    if (!ethersAdapter) {
      throw new Error('Blockchain adapter not configured: set PRIVATE_KEY and CONTRACT_ADDRESS');
    }
    const result = await ethersAdapter.transferCredits(from, to, tokenId, amount);
    return result.transactionHash;
  },
  async retireCredits(tokenId, amount, reason) {
    if (!ethersAdapter) {
      throw new Error('Blockchain adapter not configured: set PRIVATE_KEY and CONTRACT_ADDRESS');
    }
    const result = await ethersAdapter.retireCredits(tokenId, amount, reason);
    return result.transactionHash;
  },
  async getTokenBalance(owner, tokenId) {
    if (!ethersAdapter) {
      throw new Error('Blockchain adapter not configured: set PRIVATE_KEY and CONTRACT_ADDRESS');
    }
    const balance = await ethersAdapter.getBalance(owner, tokenId);
    return Number(balance);
  },
};

// Job Queue (Redis via BullMQ)
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const parsedRedis = new URL(redisUrl);
export const bullQueue = new Queue('co2-jobs', {
  connection: {
    host: parsedRedis.hostname || 'localhost',
    port: Number(parsedRedis.port) || 6379,
    password: parsedRedis.password || undefined,
    maxRetriesPerRequest: null,
  },
});

export const jobQueue: IJobQueue = {
  async enqueue(job: { type: string; data: any }): Promise<void> {
    await bullQueue.add(job.type, {
      type: job.type,
      ...job.data,
      createdAt: new Date().toISOString(),
    });
  },
};

// Domain Services
const jwtSecret = process.env.JWT_SECRET || 'co2-marketplace-dev-jwt-secret';

export const authService = new AuthService(userRepository, jwtSecret);
export const projectService = new ProjectService(
  projectRepository,
  documentRepository,
  validationRepository,
  storageAdapter
);
export const creditService = new CreditService(
  creditRepository,
  blockchainAdapter,
  jobQueue
);
export const marketplaceService = new MarketplaceService(
  marketplaceRepository,
  creditRepository,
  jobQueue
);
export const poolingService = new PoolingService(
  poolRepository,
  poolContributionRepository,
  creditRepository
);
export const subscriptionService = new SubscriptionService(
  subscriptionRepository,
  creditRepository,
  marketplaceService,
  creditService
);

// Initialize Auth Middleware
initializeAuth(authService);
