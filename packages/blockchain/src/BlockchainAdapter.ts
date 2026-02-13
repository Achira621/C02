import { ethers, Contract, Wallet, JsonRpcProvider, TransactionReceipt } from 'ethers';

/**
 * Configuration for the blockchain adapter
 */
export interface BlockchainConfig {
    rpcUrl: string;
    privateKey: string;
    contractAddress: string;
}

/**
 * Result of a minting operation
 */
export interface MintResult {
    tokenId: string;
    transactionHash: string;
    blockNumber: number;
    gasUsed: string;
}

/**
 * Result of a transfer operation
 */
export interface TransferResult {
    transactionHash: string;
    blockNumber: number;
    gasUsed: string;
}

/**
 * Result of a retirement operation
 */
export interface RetirementResult {
    transactionHash: string;
    blockNumber: number;
    gasUsed: string;
    amount: string;
}

/**
 * Credit balance information
 */
export interface CreditBalance {
    tokenId: string;
    balance: string;
    retiredAmount: string;
}

// ABI for the CarbonCredit contract (only functions we need)
const CARBON_CREDIT_ABI = [
    'function mint(address to, string memory projectId, uint256 amount, string memory metadata) external',
    'function safeTransferFrom(address from, address to, uint256 tokenId, uint256 amount, bytes memory data) external',
    'function retire(uint256 tokenId, uint256 amount, string memory reason) external',
    'function balanceOf(address account, uint256 id) external view returns (uint256)',
    'function getTokenId(string memory projectId) external view returns (uint256)',
    'function getRetiredAmount(uint256 tokenId) external view returns (uint256)',
    'function totalSupply(uint256 tokenId) external view returns (uint256)',
    'event CreditsMinted(address indexed to, uint256 indexed tokenId, uint256 amount, string projectId, string metadata)',
    'event CreditsRetired(address indexed owner, uint256 indexed tokenId, uint256 amount, string reason)',
];

/**
 * BlockchainAdapter provides a clean interface for interacting with the CarbonCredit smart contract.
 * All blockchain operations are retried with exponential backoff for fault tolerance.
 */
export class BlockchainAdapter {
    private provider: JsonRpcProvider;
    private wallet: Wallet;
    private contract: Contract;
    private maxRetries: number;
    private retryDelayMs: number;

    constructor(config: BlockchainConfig, options?: { maxRetries?: number; retryDelayMs?: number }) {
        this.provider = new JsonRpcProvider(config.rpcUrl);
        this.wallet = new Wallet(config.privateKey, this.provider);
        this.contract = new Contract(config.contractAddress, CARBON_CREDIT_ABI, this.wallet);
        this.maxRetries = options?.maxRetries ?? 3;
        this.retryDelayMs = options?.retryDelayMs ?? 1000;
    }

    /**
     * Mint new carbon credits for a project
     * @param to Recipient wallet address
     * @param projectId Unique project identifier
     * @param amount Amount of credits to mint
     * @param metadataIpfsHash IPFS hash of the credit metadata
     */
    async mintCredits(
        to: string,
        projectId: string,
        amount: number,
        metadataIpfsHash: string
    ): Promise<MintResult> {
        return this.withRetry(async () => {
            const tx = await this.contract.mint(to, projectId, amount, metadataIpfsHash);
            const receipt: TransactionReceipt = await tx.wait();

            // Parse the CreditsMinted event to get the tokenId
            const mintEvent = receipt.logs
                .map((log) => {
                    try {
                        return this.contract.interface.parseLog({ topics: log.topics as string[], data: log.data });
                    } catch {
                        return null;
                    }
                })
                .find((event) => event?.name === 'CreditsMinted');

            const tokenId = mintEvent?.args?.tokenId?.toString() ?? '0';

            return {
                tokenId,
                transactionHash: receipt.hash,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString(),
            };
        });
    }

    /**
     * Transfer carbon credits between addresses
     * @param from Source wallet address
     * @param to Destination wallet address
     * @param tokenId Token ID of the credits
     * @param amount Amount to transfer
     */
    async transferCredits(
        from: string,
        to: string,
        tokenId: string,
        amount: number
    ): Promise<TransferResult> {
        return this.withRetry(async () => {
            const tx = await this.contract.safeTransferFrom(from, to, tokenId, amount, '0x');
            const receipt: TransactionReceipt = await tx.wait();

            return {
                transactionHash: receipt.hash,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString(),
            };
        });
    }

    /**
     * Retire carbon credits permanently
     * @param tokenId Token ID of the credits to retire
     * @param amount Amount to retire
     * @param reason Reason for retirement
     */
    async retireCredits(
        tokenId: string,
        amount: number,
        reason: string
    ): Promise<RetirementResult> {
        return this.withRetry(async () => {
            const tx = await this.contract.retire(tokenId, amount, reason);
            const receipt: TransactionReceipt = await tx.wait();

            return {
                transactionHash: receipt.hash,
                blockNumber: receipt.blockNumber,
                gasUsed: receipt.gasUsed.toString(),
                amount: amount.toString(),
            };
        });
    }

    /**
     * Get credit balance for an address
     * @param address Wallet address to check
     * @param tokenId Token ID to check balance for
     */
    async getBalance(address: string, tokenId: string): Promise<CreditBalance> {
        const balance = await this.contract.balanceOf(address, tokenId);
        const retiredAmount = await this.contract.getRetiredAmount(tokenId);

        return {
            tokenId,
            balance: balance.toString(),
            retiredAmount: retiredAmount.toString(),
        };
    }

    /**
     * Get token ID for a project
     * @param projectId Project identifier
     */
    async getTokenIdForProject(projectId: string): Promise<string> {
        const tokenId = await this.contract.getTokenId(projectId);
        return tokenId.toString();
    }

    /**
     * Get total supply for a token
     * @param tokenId Token ID
     */
    async getTotalSupply(tokenId: string): Promise<string> {
        const supply = await this.contract.totalSupply(tokenId);
        return supply.toString();
    }

    /**
     * Get the wallet address used by this adapter
     */
    getWalletAddress(): string {
        return this.wallet.address;
    }

    /**
     * Validate an Ethereum address
     */
    static isValidAddress(address: string): boolean {
        return ethers.isAddress(address);
    }

    /**
     * Execute an operation with retry logic and exponential backoff
     */
    private async withRetry<T>(operation: () => Promise<T>): Promise<T> {
        let lastError: Error | null = null;

        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                return await operation();
            } catch (error) {
                lastError = error instanceof Error ? error : new Error(String(error));

                // Don't retry on certain errors (e.g., insufficient funds, invalid parameters)
                if (this.isNonRetryableError(lastError)) {
                    throw lastError;
                }

                if (attempt < this.maxRetries) {
                    const delay = this.retryDelayMs * Math.pow(2, attempt - 1);
                    await this.sleep(delay);
                }
            }
        }

        throw lastError ?? new Error('Operation failed after retries');
    }

    /**
     * Check if an error should not be retried
     */
    private isNonRetryableError(error: Error): boolean {
        const message = error.message.toLowerCase();
        return (
            message.includes('insufficient funds') ||
            message.includes('invalid address') ||
            message.includes('invalid parameter') ||
            message.includes('execution reverted')
        );
    }

    /**
     * Sleep for a specified duration
     */
    private sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}

export default BlockchainAdapter;
