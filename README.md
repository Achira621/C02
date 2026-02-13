# CO2 Carbon Credit Marketplace

Production-ready MVP for an India-first, blockchain-based carbon credit marketplace focused on MSMEs.

## 🌟 Features

- **Blockchain-Based**: Secure carbon credit trading on Polygon Mumbai testnet
- **Multi-Role System**: MSMEs, Validators, Buyers, and Admins
- **Smart Contracts**: ERC-1155 multi-token standard for carbon credits
- **Project Lifecycle**: Submit → Validate → Mint → Trade → Retire
- **Marketplace**: Buy/sell carbon credits with transparent pricing
- **Credit Pooling**: Collaborative credit pooling mechanisms
- **Subscriptions**: Automated monthly carbon offset purchases
- **KYC Integration**: User verification and compliance
- **Audit Trail**: Complete transaction history and logging

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Web    │    │   REST API      │    │   PostgreSQL    │
│   (Vite)       │◄──►│   (Express)     │◄──►│   (Prisma)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Blockchain    │
                       │ (Polygon Mumbai)│
                       └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL (if not using Docker)
- Redis (if not using Docker)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd co2-marketplace
   ```

2. **Verify setup** (Windows)
   ```bash
   scripts\verify-setup.bat
   ```
   
   **Or** (macOS/Linux)
   ```bash
   chmod +x scripts/verify-setup.sh
   ./scripts/verify-setup.sh
   ```

3. **Start with Docker (recommended)**
   ```bash
   docker-compose up -d
   ```

4. **Or start services manually**
   ```bash
   # Install dependencies
   npm install
   
   # Set up environment
   cp .env.example .env
   cp apps/web/.env.example apps/web/.env
   
   # Run database migrations
   npm run db:generate
   npm run db:migrate
   
   # Start API server
   npm run dev:api
   
   # Start web frontend (in another terminal)
   npm run dev:web
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - API: http://localhost:3001
   - API Health: http://localhost:3001/api/health

## 📁 Project Structure

```
co2-marketplace/
├── packages/
│   ├── domain/           # Pure business logic
│   ├── database/         # Prisma schema & repositories
│   ├── api/              # REST API server
│   ├── shared/           # Shared types & utilities
│   └── jobs/             # Async job workers
├── apps/
│   └── web/              # React frontend
├── contracts/            # Solidity smart contracts
├── docker/               # Docker configurations
├── docs/                 # Documentation
└── scripts/              # Deployment & utility scripts
```

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev              # Start all services in development
npm run dev:api          # Start API server only
npm run dev:web          # Start web frontend only

# Building
npm run build            # Build all packages
npm run build:api        # Build API server
npm run build:web        # Build web frontend

# Testing
npm run test             # Run all tests
npm run test:unit        # Run unit tests
npm run test:e2e         # Run end-to-end tests
npm run lint             # Run ESLint
npm run typecheck        # Run TypeScript checks

# Database
npm run db:generate      # Generate Prisma client
npm run db:migrate       # Run database migrations
npm run db:studio        # Open Prisma Studio

# Smart Contracts
npm run contract:compile # Compile contracts
npm run contract:test    # Run contract tests
npm run contract:deploy  # Deploy to testnet
```

### Smart Contract Development

```bash
cd contracts

# Compile contracts
npm run compile

# Run tests
npm run test

# Deploy to Polygon Mumbai
npm run deploy:mumbai

# Verify contract on Polygonscan
npm run verify --network polygon_mumbai <contract-address>
```

## 🌐 Blockchain Integration

### Smart Contract Features

- **ERC-1155 Multi-Token**: Efficient handling of multiple credit types
- **Role-Based Access**: MINTER_ROLE, ADMIN_ROLE for secure operations
- **Pausable**: Emergency stop functionality
- **Metadata**: IPFS integration for credit documentation
- **Events**: Comprehensive logging for all operations

### Key Functions

```solidity
// Mint new credits (MINTER_ROLE only)
function mint(address to, string projectId, uint256 amount, string metadata)

// Transfer credits
function safeTransferFrom(address from, address to, uint256 tokenId, uint256 amount)

// Retire credits permanently
function retire(uint256 tokenId, uint256 amount, string reason)

// Get credit metadata
function uri(uint256 tokenId) returns (string memory)
```

## 📊 Database Schema

### Core Tables

- **Users**: Authentication, roles, KYC status
- **Projects**: Carbon reduction projects
- **CarbonCredits**: Minted credits with blockchain references
- **MarketplaceListings**: Active credit listings
- **Orders**: Purchase transactions
- **CreditPools**: Collaborative pooling mechanisms
- **Subscriptions**: Automated offset plans
- **AuditLogs**: Complete audit trail

## 🔐 Security Features

- **JWT Authentication**: Secure token-based auth
- **Role-Based Access Control**: Granular permissions
- **KYC Verification**: User identity verification
- **Input Validation**: Comprehensive request validation
- **Audit Logging**: Complete activity tracking
- **Blockchain Security**: Immutable transaction records

## 🧪 Testing

### Unit Tests
```bash
npm run test:unit
```

### Integration Tests
```bash
npm run test:integration
```

### Smart Contract Tests
```bash
cd contracts && npm test
```

### End-to-End Tests
```bash
npm run test:e2e
```

## 🚀 Deployment

### Docker Deployment
```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Deployment
```bash
# Build applications
npm run build

# Deploy smart contracts
cd contracts
npm run deploy:mumbai

# Start production services
npm run start
```

## 📈 Monitoring & Analytics

### Health Checks
- API Health: `/api/health`
- Database Connectivity
- Redis Connection
- Blockchain RPC Status

### Metrics
- User Registration & Activity
- Project Submission & Validation
- Credit Trading Volume
- Marketplace Performance
- Subscription Analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Join our Discord community
- Email: support@co2marketplace.com

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Basic marketplace functionality
- ✅ Smart contract deployment
- ✅ User authentication
- ✅ Project submission & validation

### Phase 2 (Q2 2024)
- 🔄 Mobile application
- 🔄 Advanced analytics dashboard
- 🔄 Integration with carbon registries
- 🔄 Automated verification tools

### Phase 3 (Q3 2024)
- 📋 Cross-chain compatibility
- 📋 DeFi integration
- 📋 Carbon credit derivatives
- 📋 Enterprise features

---

**Built with ❤️ for India's sustainable future**