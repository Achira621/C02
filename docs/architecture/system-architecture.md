# CO2 Carbon Credit Marketplace Architecture Documentation

## System Overview

The CO2 Carbon Credit Marketplace is a blockchain-based platform designed for India's MSMEs to create, validate, trade, and retire carbon credits. The system integrates traditional web technologies with smart contracts on the Polygon blockchain to provide transparency, security, and efficiency.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         Web Frontend (React)                        │
│                     ┌─────────────┬─────────────┐                   │
│                     │   Mobile    │   Desktop    │                   │
│                     └─────────────┴─────────────┘                   │
└─────────────────────────┬─────────────────────────────────────────────┘
                      │ API Gateway (Express.js)                      
                      │ ┌─────────────┬─────────────┐                      
                      │   Auth      │   Business   │                      
                      │   Service   │   Logic     │                      
                      │ └─────────────┴─────────────┘                      
                      │                                        
┌─────────────────────┴─────────────────────────────────────────────┐
│                   Data Layer                                   │
│ ┌─────────────┬─────────────┬─────────────┬─────────────┐ │
│ │ PostgreSQL  │   Redis     │   IPFS     │  Blockchain  │ │
│ │ (Primary)   │   (Cache)   │ (Storage)  │  (Polygon)  │ │
│ └─────────────┴─────────────┴─────────────┴─────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. Frontend Layer

**Technology Stack:**
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Query for state management
- Playwright for testing

**Key Features:**
- Multi-device responsive design
- Real-time marketplace updates
- Wallet integration (MetaMask, WalletConnect)
- KYC document upload
- Dashboard analytics

### 2. API Gateway

**Technology Stack:**
- Node.js with Express.js
- TypeScript for type safety
- JWT for authentication
- Joi for request validation
- Helmet for security headers

**Core Services:**
- Authentication & Authorization
- Project Management
- Credit Management
- Marketplace Operations
- User Management

### 3. Business Logic Layer

**Domain Services:**
- `AuthService`: User authentication, KYC management
- `ProjectService`: Project lifecycle management
- `CreditService`: Credit minting, transfer, retirement
- `MarketplaceService`: Listing creation, trading operations
- `SubscriptionService`: Monthly offset subscriptions
- `PoolingService`: Collaborative credit pooling

### 4. Data Layer

**Primary Storage:**
- **PostgreSQL**: Structured data storage
  - Users, projects, credits, marketplace data
  - Audit logs and transaction history
  - KYC documents and status

**Cache Layer:**
- **Redis**: Session management, caching
  - User sessions and JWT tokens
  - Marketplace listings cache
  - API response caching

**File Storage:**
- **IPFS**: Document storage, metadata
  - Project documentation
  - KYC verification documents
  - Carbon credit certificates

**Blockchain:**
- **Polygon Mumbai Testnet**: Development and testing
- **Polygon Mainnet**: Production deployment
  - ERC-1155 smart contracts
  - Transaction history and verification

## Smart Contract Architecture

### Carbon Credit Contract (ERC-1155)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

contract CarbonCredit is ERC1155, AccessControl {
    // State variables
    mapping(uint256 => string) private _tokenURIs;
    mapping(uint256 => uint256) private _tokenSupplies;
    
    // Roles
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    
    // Events
    event CreditsMinted(address indexed to, uint256 indexed tokenId, uint256 amount);
    event CreditsTransferred(address indexed from, address indexed to, uint256 indexed tokenId, uint256 amount);
    event CreditsRetired(uint256 indexed tokenId, uint256 amount, string reason);
    
    // Functions
    function mint(address to, string memory projectId, uint256 amount, string memory metadata) 
        external onlyRole(MINTER_ROLE) { ... }
    
    function transferFrom(address from, address to, uint256 tokenId, uint256 amount) 
        external override { ... }
        
    function retire(uint256 tokenId, uint256 amount, string memory reason) 
        external { ... }
}
```

### Key Contract Features

1. **Multi-Token Standard (ERC-1155)**
   - Efficient handling of multiple credit types
   - Batch operations support
   - Gas-efficient transfers

2. **Role-Based Access Control**
   - `MINTER_ROLE`: Credit minting permissions
   - `ADMIN_ROLE`: Contract management permissions
   - Emergency pause functionality

3. **Audit Trail**
   - Comprehensive event logging
   - On-chain transparency
   - IPFS integration for metadata

## Database Schema

### Core Tables

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('MSME', 'VALIDATOR', 'BUYER', 'ADMIN')),
    kyc_status VARCHAR(50) DEFAULT 'PENDING',
    wallet_address VARCHAR(42),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    msme_id UUID REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    methodology VARCHAR(100) NOT NULL,
    estimated_credits INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'DRAFT',
    ipfs_hash VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Carbon credits table
CREATE TABLE carbon_credits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id),
    token_id VARCHAR(64),
    amount INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'AVAILABLE',
    owner_id UUID REFERENCES users(id),
    mint_tx_hash VARCHAR(66),
    minted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Marketplace listings
CREATE TABLE marketplace_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    credit_id UUID REFERENCES carbon_credits(id),
    seller_id UUID REFERENCES users(id),
    price_per_unit DECIMAL(10,2) NOT NULL,
    quantity_available INTEGER NOT NULL,
    listed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);
```

### Indexes and Performance

```sql
-- Performance indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_projects_msme_id ON projects(msme_id);
CREATE INDEX idx_credits_owner_id ON carbon_credits(owner_id);
CREATE INDEX idx_credits_status ON carbon_credits(status);
CREATE INDEX idx_listings_seller_id ON marketplace_listings(seller_id);
CREATE INDEX idx_listings_active ON marketplace_listings(is_active);

-- Composite indexes for common queries
CREATE INDEX idx_credits_owner_status ON carbon_credits(owner_id, status);
CREATE INDEX idx_listings_price_active ON marketplace_listings(price_per_unit, is_active);
```

## Security Architecture

### Authentication & Authorization

1. **JWT-Based Authentication**
   - Stateless token authentication
   - Configurable expiration (24h default)
   - Refresh token mechanism

2. **Role-Based Access Control**
   - MSME: Project creation, credit minting
   - Validator: Project approval, credit verification
   - Buyer: Marketplace participation, credit purchase
   - Admin: System management, user oversight

3. **KYC Integration**
   - Document upload and verification
   - Status tracking (PENDING → APPROVED/REJECTED)
   - Integration with external verification services

### Data Protection

1. **Encryption at Rest**
   - Database connections encrypted (TLS 1.3)
   - Password hashing with bcrypt (cost factor 12)
   - Sensitive data encryption in database

2. **API Security**
   - Rate limiting per user tier
   - CORS configuration for frontend domains
   - SQL injection prevention
   - Request validation with Joi schemas

3. **Blockchain Security**
   - Multi-signature wallet for critical operations
   - Contract upgrade mechanisms
   - Emergency pause functionality

## Performance & Scalability

### Caching Strategy

```javascript
// Multi-level caching
const cacheConfig = {
  // L1: In-memory cache (1 second TTL)
  userSessions: { type: 'memory', ttl: 1000 },
  
  // L2: Redis cache (5 minute TTL)
  marketplaceData: { type: 'redis', ttl: 300000 },
  projectListings: { type: 'redis', ttl: 300000 },
  
  // L3: Database cache (1 hour TTL)
  historicalData: { type: 'database', ttl: 3600000 }
};
```

### Database Optimization

1. **Connection Pooling**
   - Maximum 20 connections per instance
   - Connection timeout: 30 seconds
   - Health checks every 60 seconds

2. **Query Optimization**
   - Prepared statements for repeated queries
   - Pagination for large datasets
   - Read replicas for analytics queries

### Load Balancing

```yaml
# Application load balancer configuration
load_balancer:
  algorithm: "least_connections"
  health_check:
    path: "/api/health"
    interval: 30
    timeout: 5
    retries: 3
  
  backend_servers:
    - host: "api-server-1"
      weight: 1
    - host: "api-server-2" 
      weight: 1
    - host: "api-server-3"
      weight: 1
```

## Monitoring & Observability

### Application Metrics

```javascript
// Key performance indicators
const metrics = {
  // Business metrics
  creditsMinted: new Counter('credits_minted_total'),
  creditsTransferred: new Counter('credits_transferred_total'),
  activeProjects: new Gauge('projects_active_total'),
  
  // Technical metrics
  apiResponseTime: new Histogram('api_response_time_seconds'),
  databaseConnections: new Gauge('database_connections_active'),
  cacheHitRate: new Gauge('cache_hit_rate'),
  
  // Error metrics
  errorRate: new Counter('errors_total', ['type', 'endpoint']),
  circuitBreakerState: new Gauge('circuit_breaker_state')
};
```

### Health Monitoring

```javascript
// Comprehensive health check
const healthCheck = {
  api: await checkApiHealth(),
  database: await checkDatabaseHealth(),
  redis: await checkRedisHealth(),
  blockchain: await checkBlockchainHealth(),
  overall: 'healthy' // degraded if any service is down
};

// Response format
{
  "status": "healthy|degraded|unhealthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "api": "healthy",
    "database": "healthy", 
    "redis": "healthy",
    "blockchain": "degraded"
  },
  "version": "1.0.0",
  "uptime": 86400
}
```

## Deployment Architecture

### Container Configuration

```dockerfile
# Multi-stage build for production
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS runner
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Security hardening
RUN addgroup -g node && adduser -g node -G node
USER node
EXPOSE 3001
CMD ["npm", "start"]
```

### Environment Configuration

```yaml
# docker-compose.yml for development
version: '3.8'
services:
  api:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://user:pass@postgres:5432/co2db
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=dev-secret
    depends_on:
      - postgres
      - redis
      
  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=co2db
      - POSTGRES_USER=co2user
      - POSTGRES_PASSWORD=co2pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
      
  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
```

## Integration Patterns

### External Service Integrations

1. **Payment Gateways**
   - Razorpay for Indian users
   - Stripe for international users
   - UPI integration for domestic payments

2. **KYC Verification**
   - Aadhaar API integration
   - PAN card verification
   - Bank account validation

3. **Blockchain Oracles**
   - Chainlink Price Feeds
   - Weather data for renewable energy verification
   - Carbon registry APIs

### Webhook System

```javascript
// Event-driven architecture
const webhookEvents = {
  'project.approved': 'notify_msme_webhook',
  'credit.minted': 'update_credit_balance', 
  'marketplace.sale': 'process_payment',
  'kyc.verified': 'enable_trading_features'
};

// Webhook payload format
{
  "eventId": "evt_1234567890",
  "eventType": "credit.minted",
  "data": {
    "creditId": "credit_123",
    "amount": 500,
    "owner": "user_456"
  },
  "timestamp": "2024-01-01T00:00:00.000Z",
  "signature": "sha256_hash"
}
```

## Disaster Recovery

### Backup Strategy

1. **Database Backups**
   - Point-in-time recovery (PITR)
   - Daily full backups (30-day retention)
   - Transaction log shipping to S3

2. **Blockchain State**
   - Multiple validator nodes
   - Contract upgrade mechanisms
   - Emergency pause functionality

3. **Application State**
   - Session replication across Redis clusters
   - File storage synchronization
   - Graceful degradation procedures

This architecture provides a robust, scalable foundation for the CO2 Carbon Credit Marketplace, ensuring high availability, security, and performance for Indian MSMEs and global participants.