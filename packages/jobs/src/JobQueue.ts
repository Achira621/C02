import { Queue, QueueOptions } from 'bullmq';
import { Redis } from 'ioredis';

/**
 * Job types supported by the system
 */
export enum JobType {
    MINT_CREDITS = 'mint_credits',
    TRANSFER_CREDITS = 'transfer_credits',
    RETIRE_CREDITS = 'retire_credits',
    UPLOAD_METADATA = 'upload_metadata',
    PROCESS_SUBSCRIPTION = 'process_subscription',
    SYNC_BLOCKCHAIN_STATE = 'sync_blockchain_state',
}

/**
 * Base job data interface
 */
export interface BaseJobData {
    correlationId: string;
    userId: string;
    createdAt: string;
}

/**
 * Mint credits job data
 */
export interface MintCreditsJobData extends BaseJobData {
    type: JobType.MINT_CREDITS;
    projectId: string;
    recipientAddress: string;
    amount: number;
    metadataIpfsHash: string;
}

/**
 * Transfer credits job data
 */
export interface TransferCreditsJobData extends BaseJobData {
    type: JobType.TRANSFER_CREDITS;
    creditId: string;
    tokenId: string;
    fromAddress: string;
    toAddress: string;
    amount: number;
}

/**
 * Retire credits job data
 */
export interface RetireCreditsJobData extends BaseJobData {
    type: JobType.RETIRE_CREDITS;
    creditId: string;
    tokenId: string;
    amount: number;
    reason: string;
}

/**
 * Upload metadata job data
 */
export interface UploadMetadataJobData extends BaseJobData {
    type: JobType.UPLOAD_METADATA;
    projectId: string;
    metadata: Record<string, unknown>;
}

/**
 * Process subscription job data
 */
export interface ProcessSubscriptionJobData extends BaseJobData {
    type: JobType.PROCESS_SUBSCRIPTION;
    subscriptionId: string;
}

/**
 * Sync blockchain state job data
 */
export interface SyncBlockchainStateJobData extends BaseJobData {
    type: JobType.SYNC_BLOCKCHAIN_STATE;
    tokenIds: string[];
}

/**
 * Union type for all job data
 */
export type JobData =
    | MintCreditsJobData
    | TransferCreditsJobData
    | RetireCreditsJobData
    | UploadMetadataJobData
    | ProcessSubscriptionJobData
    | SyncBlockchainStateJobData;

/**
 * Job queue configuration
 */
export interface QueueConfig {
    redisUrl: string;
    queueName?: string;
}

/**
 * Job options for scheduling
 */
export interface JobOptions {
    priority?: number;
    delay?: number;
    attempts?: number;
    backoff?: {
        type: 'exponential' | 'fixed';
        delay: number;
    };
    removeOnComplete?: boolean | number;
    removeOnFail?: boolean | number;
}

/**
 * Default job options
 */
const DEFAULT_JOB_OPTIONS: JobOptions = {
    attempts: 5,
    backoff: {
        type: 'exponential',
        delay: 1000,
    },
    removeOnComplete: 100,
    removeOnFail: 500,
};

/**
 * JobQueue provides a Redis-backed job queue for async processing of blockchain
 * and storage operations. Uses BullMQ for reliability and retry handling.
 */
export class JobQueue {
    private queue: Queue;
    private connection: Redis;

    constructor(config: QueueConfig) {
        this.connection = new Redis(config.redisUrl, {
            maxRetriesPerRequest: null, // Required for BullMQ
        });

        const queueOptions: QueueOptions = {
            connection: this.connection,
            defaultJobOptions: {
                attempts: DEFAULT_JOB_OPTIONS.attempts,
                backoff: DEFAULT_JOB_OPTIONS.backoff,
                removeOnComplete: DEFAULT_JOB_OPTIONS.removeOnComplete,
                removeOnFail: DEFAULT_JOB_OPTIONS.removeOnFail,
            },
        };

        this.queue = new Queue(config.queueName ?? 'co2-jobs', queueOptions);
    }

    /**
     * Add a mint credits job to the queue
     */
    async addMintCreditsJob(
        projectId: string,
        recipientAddress: string,
        amount: number,
        metadataIpfsHash: string,
        userId: string,
        options?: JobOptions
    ): Promise<string> {
        const jobData: MintCreditsJobData = {
            type: JobType.MINT_CREDITS,
            correlationId: this.generateCorrelationId(),
            userId,
            projectId,
            recipientAddress,
            amount,
            metadataIpfsHash,
            createdAt: new Date().toISOString(),
        };

        const job = await this.queue.add(JobType.MINT_CREDITS, jobData, {
            ...DEFAULT_JOB_OPTIONS,
            ...options,
        });

        return job.id ?? jobData.correlationId;
    }

    /**
     * Add a transfer credits job to the queue
     */
    async addTransferCreditsJob(
        creditId: string,
        tokenId: string,
        fromAddress: string,
        toAddress: string,
        amount: number,
        userId: string,
        options?: JobOptions
    ): Promise<string> {
        const jobData: TransferCreditsJobData = {
            type: JobType.TRANSFER_CREDITS,
            correlationId: this.generateCorrelationId(),
            userId,
            creditId,
            tokenId,
            fromAddress,
            toAddress,
            amount,
            createdAt: new Date().toISOString(),
        };

        const job = await this.queue.add(JobType.TRANSFER_CREDITS, jobData, {
            ...DEFAULT_JOB_OPTIONS,
            ...options,
        });

        return job.id ?? jobData.correlationId;
    }

    /**
     * Add a retire credits job to the queue
     */
    async addRetireCreditsJob(
        creditId: string,
        tokenId: string,
        amount: number,
        reason: string,
        userId: string,
        options?: JobOptions
    ): Promise<string> {
        const jobData: RetireCreditsJobData = {
            type: JobType.RETIRE_CREDITS,
            correlationId: this.generateCorrelationId(),
            userId,
            creditId,
            tokenId,
            amount,
            reason,
            createdAt: new Date().toISOString(),
        };

        const job = await this.queue.add(JobType.RETIRE_CREDITS, jobData, {
            ...DEFAULT_JOB_OPTIONS,
            ...options,
        });

        return job.id ?? jobData.correlationId;
    }

    /**
     * Add a process subscription job to the queue
     */
    async addProcessSubscriptionJob(
        subscriptionId: string,
        userId: string,
        options?: JobOptions
    ): Promise<string> {
        const jobData: ProcessSubscriptionJobData = {
            type: JobType.PROCESS_SUBSCRIPTION,
            correlationId: this.generateCorrelationId(),
            userId,
            subscriptionId,
            createdAt: new Date().toISOString(),
        };

        const job = await this.queue.add(JobType.PROCESS_SUBSCRIPTION, jobData, {
            ...DEFAULT_JOB_OPTIONS,
            ...options,
        });

        return job.id ?? jobData.correlationId;
    }

    /**
     * Get job status by ID
     */
    async getJobStatus(jobId: string): Promise<{
        state: string;
        progress: number;
        failedReason?: string;
        result?: unknown;
    } | null> {
        const job = await this.queue.getJob(jobId);
        if (!job) return null;

        const state = await job.getState();
        return {
            state,
            progress: job.progress as number,
            failedReason: job.failedReason,
            result: job.returnvalue,
        };
    }

    /**
     * Get queue statistics
     */
    async getQueueStats(): Promise<{
        waiting: number;
        active: number;
        completed: number;
        failed: number;
        delayed: number;
    }> {
        const [waiting, active, completed, failed, delayed] = await Promise.all([
            this.queue.getWaitingCount(),
            this.queue.getActiveCount(),
            this.queue.getCompletedCount(),
            this.queue.getFailedCount(),
            this.queue.getDelayedCount(),
        ]);

        return { waiting, active, completed, failed, delayed };
    }

    /**
     * Close the queue connection
     */
    async close(): Promise<void> {
        await this.queue.close();
        await this.connection.quit();
    }

    /**
     * Generate a unique correlation ID for job tracking
     */
    private generateCorrelationId(): string {
        return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
    }
}

export default JobQueue;
