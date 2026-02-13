import { Worker, Job } from 'bullmq';
import { Redis } from 'ioredis';
import {
    JobData,
    JobType,
    MintCreditsJobData,
    TransferCreditsJobData,
    RetireCreditsJobData,
    ProcessSubscriptionJobData,
} from './JobQueue';

/**
 * Handler functions for each job type
 */
export interface JobHandlers {
    onMintCredits: (data: MintCreditsJobData) => Promise<{ transactionHash: string; tokenId: string }>;
    onTransferCredits: (data: TransferCreditsJobData) => Promise<{ transactionHash: string }>;
    onRetireCredits: (data: RetireCreditsJobData) => Promise<{ transactionHash: string }>;
    onProcessSubscription: (data: ProcessSubscriptionJobData) => Promise<{ processed: boolean }>;
}

/**
 * Worker configuration
 */
export interface WorkerConfig {
    redisUrl: string;
    queueName?: string;
    concurrency?: number;
}

/**
 * Job result callback
 */
export type JobResultCallback = (
    jobId: string,
    jobType: JobType,
    success: boolean,
    result?: unknown,
    error?: Error
) => void;

/**
 * JobWorker processes jobs from the queue using provided handler functions.
 * This separates the infrastructure concern (queue processing) from business logic (handlers).
 */
export class JobWorker {
    private worker: Worker;
    private connection: Redis;
    private handlers: JobHandlers;
    private onResult?: JobResultCallback;

    constructor(
        config: WorkerConfig,
        handlers: JobHandlers,
        onResult?: JobResultCallback
    ) {
        this.handlers = handlers;
        this.onResult = onResult;

        this.connection = new Redis(config.redisUrl, {
            maxRetriesPerRequest: null,
        });

        this.worker = new Worker(
            config.queueName ?? 'co2-jobs',
            async (job: Job<JobData>) => this.processJob(job),
            {
                connection: this.connection,
                concurrency: config.concurrency ?? 5,
            }
        );

        this.setupEventHandlers();
    }

    /**
     * Process a job based on its type
     */
    private async processJob(job: Job<JobData>): Promise<unknown> {
        const data = job.data;

        try {
            switch (data.type) {
                case JobType.MINT_CREDITS:
                    return await this.handlers.onMintCredits(data as MintCreditsJobData);

                case JobType.TRANSFER_CREDITS:
                    return await this.handlers.onTransferCredits(data as TransferCreditsJobData);

                case JobType.RETIRE_CREDITS:
                    return await this.handlers.onRetireCredits(data as RetireCreditsJobData);

                case JobType.PROCESS_SUBSCRIPTION:
                    return await this.handlers.onProcessSubscription(data as ProcessSubscriptionJobData);

                default:
                    throw new Error(`Unknown job type: ${(data as { type: string }).type}`);
            }
        } catch (error) {
            // Log and rethrow for BullMQ retry handling
            console.error(`Job ${job.id} failed:`, error);
            throw error;
        }
    }

    /**
     * Set up event handlers for job lifecycle
     */
    private setupEventHandlers(): void {
        this.worker.on('completed', (job: Job<JobData>, result: unknown) => {
            console.log(`Job ${job.id} completed successfully`);
            this.onResult?.(job.id ?? '', job.data.type, true, result);
        });

        this.worker.on('failed', (job: Job<JobData> | undefined, error: Error) => {
            console.error(`Job ${job?.id} failed:`, error.message);
            this.onResult?.(job?.id ?? '', job?.data.type ?? JobType.MINT_CREDITS, false, undefined, error);
        });

        this.worker.on('progress', (job: Job<JobData>, progress: number | object) => {
            console.log(`Job ${job.id} progress: ${JSON.stringify(progress)}`);
        });

        this.worker.on('error', (error: Error) => {
            console.error('Worker error:', error);
        });
    }

    /**
     * Check if the worker is running
     */
    isRunning(): boolean {
        return this.worker.isRunning();
    }

    /**
     * Pause the worker
     */
    async pause(): Promise<void> {
        await this.worker.pause();
    }

    /**
     * Resume the worker
     */
    resume(): void {
        this.worker.resume();
    }

    /**
     * Close the worker gracefully
     */
    async close(): Promise<void> {
        await this.worker.close();
        await this.connection.quit();
    }
}

export default JobWorker;
