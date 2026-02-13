import FormData from 'form-data';

/**
 * Configuration for the storage adapter
 */
export interface StorageConfig {
    pinataApiKey: string;
    pinataSecretKey: string;
    ipfsGateway?: string;
}

/**
 * Result of an upload operation
 */
export interface UploadResult {
    ipfsHash: string;
    gatewayUrl: string;
    size: number;
}

/**
 * Metadata for a carbon credit
 */
export interface CreditMetadata {
    projectId: string;
    projectTitle: string;
    methodology: string;
    vintageYear: number;
    location: string;
    certificationBody?: string;
    additionalData?: Record<string, unknown>;
}

/**
 * Project document metadata
 */
export interface DocumentMetadata {
    projectId: string;
    documentType: string;
    fileName: string;
    mimeType: string;
    uploadedBy: string;
    uploadedAt: string;
}

/**
 * StorageAdapter provides off-chain storage functionality using IPFS via Pinata.
 * Large metadata and documents are stored on IPFS, with only the content hash referenced on-chain.
 */
export class StorageAdapter {
    private apiKey: string;
    private secretKey: string;
    private gateway: string;
    private maxRetries: number;
    private retryDelayMs: number;

    private readonly PINATA_PIN_JSON_URL = 'https://api.pinata.cloud/pinning/pinJSONToIPFS';
    private readonly PINATA_PIN_FILE_URL = 'https://api.pinata.cloud/pinning/pinFileToIPFS';
    private readonly PINATA_UNPIN_URL = 'https://api.pinata.cloud/pinning/unpin';

    constructor(config: StorageConfig, options?: { maxRetries?: number; retryDelayMs?: number }) {
        this.apiKey = config.pinataApiKey;
        this.secretKey = config.pinataSecretKey;
        this.gateway = config.ipfsGateway ?? 'https://gateway.pinata.cloud/ipfs/';
        this.maxRetries = options?.maxRetries ?? 3;
        this.retryDelayMs = options?.retryDelayMs ?? 1000;
    }

    /**
     * Upload carbon credit metadata to IPFS
     * @param metadata The credit metadata to store
     */
    async uploadCreditMetadata(metadata: CreditMetadata): Promise<UploadResult> {
        return this.withRetry(async () => {
            const response = await fetch(this.PINATA_PIN_JSON_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'pinata_api_key': this.apiKey,
                    'pinata_secret_api_key': this.secretKey,
                },
                body: JSON.stringify({
                    pinataContent: metadata,
                    pinataMetadata: {
                        name: `credit-metadata-${metadata.projectId}`,
                        keyvalues: {
                            projectId: metadata.projectId,
                            type: 'credit-metadata',
                        },
                    },
                }),
            });

            if (!response.ok) {
                throw new Error(`Pinata upload failed: ${response.statusText}`);
            }

            const data = await response.json();
            return {
                ipfsHash: data.IpfsHash,
                gatewayUrl: `${this.gateway}${data.IpfsHash}`,
                size: data.PinSize,
            };
        });
    }

    /**
     * Upload a project document to IPFS
     * @param fileBuffer The file content as a buffer
     * @param metadata Document metadata
     */
    async uploadDocument(
        fileBuffer: Buffer,
        metadata: DocumentMetadata
    ): Promise<UploadResult> {
        return this.withRetry(async () => {
            const formData = new FormData();
            formData.append('file', fileBuffer, {
                filename: metadata.fileName,
                contentType: metadata.mimeType,
            });

            formData.append('pinataMetadata', JSON.stringify({
                name: metadata.fileName,
                keyvalues: {
                    projectId: metadata.projectId,
                    documentType: metadata.documentType,
                    uploadedBy: metadata.uploadedBy,
                    uploadedAt: metadata.uploadedAt,
                },
            }));

            const response = await fetch(this.PINATA_PIN_FILE_URL, {
                method: 'POST',
                headers: {
                    'pinata_api_key': this.apiKey,
                    'pinata_secret_api_key': this.secretKey,
                    ...formData.getHeaders(),
                },
                body: formData as unknown as BodyInit,
            });

            if (!response.ok) {
                throw new Error(`Pinata file upload failed: ${response.statusText}`);
            }

            const data = await response.json();
            return {
                ipfsHash: data.IpfsHash,
                gatewayUrl: `${this.gateway}${data.IpfsHash}`,
                size: data.PinSize,
            };
        });
    }

    /**
     * Upload arbitrary JSON data to IPFS
     * @param data The data to store
     * @param name A name for the pinned content
     */
    async uploadJSON(data: Record<string, unknown>, name: string): Promise<UploadResult> {
        return this.withRetry(async () => {
            const response = await fetch(this.PINATA_PIN_JSON_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'pinata_api_key': this.apiKey,
                    'pinata_secret_api_key': this.secretKey,
                },
                body: JSON.stringify({
                    pinataContent: data,
                    pinataMetadata: { name },
                }),
            });

            if (!response.ok) {
                throw new Error(`Pinata JSON upload failed: ${response.statusText}`);
            }

            const result = await response.json();
            return {
                ipfsHash: result.IpfsHash,
                gatewayUrl: `${this.gateway}${result.IpfsHash}`,
                size: result.PinSize,
            };
        });
    }

    /**
     * Fetch content from IPFS by hash
     * @param ipfsHash The IPFS content hash
     */
    async fetchContent<T>(ipfsHash: string): Promise<T> {
        return this.withRetry(async () => {
            const response = await fetch(`${this.gateway}${ipfsHash}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch IPFS content: ${response.statusText}`);
            }
            return response.json();
        });
    }

    /**
     * Unpin content from Pinata (does not remove from IPFS network, but stops paying for storage)
     * @param ipfsHash The IPFS hash to unpin
     */
    async unpin(ipfsHash: string): Promise<void> {
        await this.withRetry(async () => {
            const response = await fetch(`${this.PINATA_UNPIN_URL}/${ipfsHash}`, {
                method: 'DELETE',
                headers: {
                    'pinata_api_key': this.apiKey,
                    'pinata_secret_api_key': this.secretKey,
                },
            });

            if (!response.ok && response.status !== 404) {
                throw new Error(`Pinata unpin failed: ${response.statusText}`);
            }
        });
    }

    /**
     * Get the gateway URL for an IPFS hash
     * @param ipfsHash The IPFS content hash
     */
    getGatewayUrl(ipfsHash: string): string {
        return `${this.gateway}${ipfsHash}`;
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

                if (attempt < this.maxRetries) {
                    const delay = this.retryDelayMs * Math.pow(2, attempt - 1);
                    await this.sleep(delay);
                }
            }
        }

        throw lastError ?? new Error('Operation failed after retries');
    }

    /**
     * Sleep for a specified duration
     */
    private sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}

export default StorageAdapter;
