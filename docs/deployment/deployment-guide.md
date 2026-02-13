# CO2 Carbon Credit Marketplace - Deployment Guide

## Overview

This guide covers deploying the CO2 Carbon Credit Marketplace to various environments including local development, testnet, and production.

## Prerequisites

### System Requirements

**Minimum:**
- Node.js 18.x or higher
- Docker & Docker Compose
- Git
- 8GB RAM
- 20GB storage

**Recommended:**
- Node.js 20.x
- 16GB RAM
- 50GB storage
- Multi-core CPU (4+ cores)

### External Dependencies

- **Database**: PostgreSQL 15+ (or managed service)
- **Cache**: Redis 7+ (or managed service)
- **Blockchain**: Polygon testnet/mainnet access
- **Storage**: IPFS node or Pinata account

## Environment Setup

### 1. Clone Repository

```bash
git clone https://github.com/your-org/co2-marketplace.git
cd co2-marketplace
```

### 2. Configure Environment Variables

Create `.env` file:

```bash
# Application
NODE_ENV=production|development|testnet
PORT=3001
JWT_SECRET=your-super-secure-jwt-secret-here

# Database
DATABASE_URL=postgresql://username:password@host:5432/database_name
DATABASE_POOL_SIZE=20

# Redis
REDIS_URL=redis://username:password@host:6379
REDIS_TTL=300

# Blockchain
PRIVATE_KEY=your-wallet-private-key-here
POLYGONSCAN_API_KEY=your-polygonscan-api-key
POLYGON_RPC_URL=https://polygon-rpc.com
CONTRACT_ADDRESS=deployed-contract-address

# File Storage
IPFS_GATEWAY_URL=https://ipfs.io/ipfs/
PINATA_API_KEY=your-pinata-api-key

# External Services
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_SECRET=your-razorpay-secret
STRIPE_SECRET_KEY=sk_live_your-stripe-secret

# Monitoring
SENTRY_DSN=https://your-sentry-dsn
LOG_LEVEL=info
```

### 3. Install Dependencies

```bash
# Install all workspace dependencies
npm install

# Build all packages
npm run build

# Generate Prisma client
npm run db:generate
```

## Local Development Deployment

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Setup

```bash
# Start PostgreSQL
sudo systemctl start postgresql

# Start Redis
sudo systemctl start redis

# Run database migrations
npm run db:migrate

# Start API server
npm run dev:api

# Start frontend (new terminal)
npm run dev:web
```

### Verification

```bash
# Check API health
curl http://localhost:3001/api/health

# Check frontend
curl http://localhost:3000

# Run tests
npm run test
npm run test:e2e
```

## Testnet Deployment

### 1. Smart Contract Deployment

```bash
# Navigate to contracts directory
cd contracts

# Install dependencies
npm install

# Deploy to Polygon Mumbai testnet
./scripts/deploy-testnet.sh
```

**Expected Output:**
```
🚀 Starting CO2 Marketplace Testnet Deployment...
📡 Network: Polygon Mumbai Testnet
🔨 Compiling contracts...
🚀 Deploying contracts...
✅ CarbonCredit deployed successfully!
📍 Contract address: 0x1234567890123456789012345678901234567890
🔗 Transaction hash: 0xabcdef1234567890123456789012345678901234567890
✅ Contract verified successfully!
📋 Contract Deployment Summary:
   - Network: Polygon Mumbai Testnet
   - Contract: CarbonCredit
   - Address: 0x1234567890123456789012345678901234567890
```

### 2. Backend Deployment

```bash
# Build for production
npm run build

# Set testnet environment
export NODE_ENV=testnet

# Deploy API server
# Using PM2
pm2 start ecosystem.config.js

# Using Docker
docker build -t co2-marketplace-api:testnet .
docker run -d \
  --name co2-api-testnet \
  -p 3001:3001 \
  --env-file .env.testnet \
  co2-marketplace-api:testnet
```

### 3. Frontend Deployment

```bash
# Build with testnet configuration
cd apps/web
npm run build

# Deploy to Vercel/Netlify
vercel --prod
# or
netlify deploy --prod --dir=dist
```

### 4. Environment Configuration

Update frontend environment variables:

```javascript
// apps/web/.env.production
VITE_API_URL=https://api-testnet.co2marketplace.com
VITE_CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890
VITE_NETWORK_ID=80001
VITE_BLOCKCHAIN_EXPLORER=https://mumbai.polygonscan.com
```

## Production Deployment

### 1. Infrastructure Setup

#### Cloud Provider Options

**AWS:**
```yaml
# ECS Fargate configuration
Resources:
  - Application Load Balancer
  - RDS PostgreSQL (Multi-AZ)
  - ElastiCache Redis
  - S3 for file storage
  - CloudFront CDN

# Production environment variables
Environment:
  - NODE_ENV: production
  - DATABASE_URL: ${RDS_ENDPOINT}
  - REDIS_URL: ${ELASTICACHE_ENDPOINT}
  - PRIVATE_KEY: ${SECRETS_MANAGER}
```

**Google Cloud:**
```yaml
# Cloud Run configuration
Resources:
  - Cloud Load Balancer
  - Cloud SQL PostgreSQL
  - Memorystore Redis
  - Cloud Storage buckets

# Environment configuration
gcloud run deploy co2-marketplace-api \
  --image gcr.io/your-project/co2-marketplace \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,DATABASE_URL=${DB_URL}
```

**Azure:**
```yaml
# Container Instances configuration
Resources:
  - Application Gateway
  - Azure Database PostgreSQL
  - Redis Cache
  - Blob Storage

# Deployment script
az containerapp up \
  --resource-group co2-marketplace \
  --name co2-api \
  --image co2-marketplace:latest \
  --environment-vars NODE_ENV=production DATABASE_URL=${DB_URL}
```

### 2. Database Setup

#### PostgreSQL Configuration

```sql
-- Production database settings
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '256MB';
ALTER SYSTEM SET checkpoint_completion_target = 0.9;

-- Create indexes for performance
CREATE INDEX CONCURRENTLY idx_credits_owner_status 
ON carbon_credits(owner_id, status);

-- Set up replication if needed
CREATE USER replicator WITH REPLICATION;
GRANT SELECT, REPLICATION SLAVE ON ALL TABLES IN SCHEMA public TO replicator;
```

#### Connection Pooling

```javascript
// Production database config
const dbConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  pool: {
    min: 5,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
  ssl: {
    rejectUnauthorized: false,
    ca: process.env.DB_CA_CERT
  }
};
```

### 3. Load Balancer Configuration

#### Nginx Configuration

```nginx
# /etc/nginx/sites-available/co2-marketplace
upstream co2_api {
    server api-1.internal:3001;
    server api-2.internal:3001;
    server api-3.internal:3001;
    
    # Health checks
    keepalive 32;
    keepalive_requests 100;
    keepalive_timeout 30s;
}

server {
    listen 80;
    listen [::]:80;
    server_name api.co2marketplace.com;
    
    # SSL configuration
    ssl_certificate /etc/letsencrypt/live/api.co2marketplace.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.co2marketplace.com/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
    
    # API rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    
    location /api/ {
        proxy_pass http://co2_api;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Host $host;
        
        # Timeouts
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }
    
    location / {
        proxy_pass http://co2_api;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Host $host;
    }
}
```

### 4. SSL Certificate Setup

```bash
# Using Let's Encrypt
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d api.co2marketplace.com -d co2marketplace.com
sudo systemctl reload nginx

# Auto-renewal
sudo crontab -e
0 12 * * * /usr/bin/certbot renew --quiet
```

## Monitoring & Logging

### 1. Application Monitoring

```bash
# PM2 configuration (ecosystem.config.js)
module.exports = {
  apps: [{
    name: 'co2-api',
    script: 'dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

### 2. System Metrics

```yaml
# Prometheus configuration
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'co2-marketplace'
    static_configs:
      - targets: ['localhost:3001/metrics']
    metrics_path: '/api/metrics'
    scrape_interval: 5s

# Grafana dashboard
dashboards:
  - api-performance
  - business-metrics
  - system-health
  - blockchain-activity
```

### 3. Error Tracking

```javascript
// Sentry configuration for production
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  beforeSend(event) {
    // Filter out sensitive data
    if (event.exception) {
      event.exception.values[0].stacktrace = undefined;
    }
    return event;
  }
});
```

## CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]
    tags: ['v*']

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - name: Install dependencies
        run: npm ci
      - name: Run tests
        run: npm run test
      - name: Run E2E tests
        run: npm run test:e2e

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to production
        env:
          PRIVATE_KEY: ${{ secrets.PRIVATE_KEY }}
        run: |
          # Deploy smart contracts
          cd contracts && ./scripts/deploy-production.sh
          
          # Deploy backend
          docker build -t ${{ secrets.REGISTRY_URL }}/co2-api:${{ github.sha }} .
          docker push ${{ secrets.REGISTRY_URL }}/co2-api:${{ github.sha }}
          
          # Deploy frontend
          cd apps/web && npm run build
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

## Security Hardening

### 1. Container Security

```dockerfile
# Security-focused Dockerfile
FROM node:18-alpine AS base

# Create non-root user
RUN addgroup -g node && adduser -g node -G node

# Security updates
RUN apk update && apk upgrade && \
    apk add --no-cache dumb-init && \
    rm -rf /var/cache/apk/*

# Switch to non-root user
USER node

# Minimal attack surface
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s \
  CMD curl -f http://localhost:3001/api/health || exit 1

CMD ["node", "dist/index.js"]
```

### 2. Network Security

```bash
# Firewall rules (UFW)
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow from 10.0.0.0/0 to any port 5432  # Database
sudo ufw allow from 10.0.0.0/0 to any port 6379  # Redis
sudo ufw enable

# Fail2Ban for SSH protection
sudo apt-get install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. Application Security

```javascript
// Security middleware configuration
const securityConfig = {
  helmet: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"]
      }
    },
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP'
    }
  }
};
```

## Disaster Recovery

### 1. Backup Strategy

```bash
#!/bin/bash
# backup-script.sh
DATE=$(date +%Y%m%d_%H%M%S)

# Database backup
pg_dump -h localhost -U postgres -d co2db | gzip > backups/db_backup_$DATE.sql.gz

# Upload to S3
aws s3 cp backups/db_backup_$DATE.sql.gz s3://co2-marketplace-backups/database/

# Clean old backups (keep 30 days)
find backups/ -name "*.gz" -mtime +30 -delete

echo "Backup completed: db_backup_$DATE.sql.gz"
```

### 2. Recovery Procedures

```bash
# recovery-script.sh
BACKUP_FILE=$1

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: ./recovery-script.sh backup_file.sql.gz"
    exit 1
fi

# Stop application
pm2 stop co2-api

# Restore database
gunzip -c $BACKUP_FILE | psql -h localhost -U postgres -d co2db

# Start application
pm2 start co2-api

echo "Recovery completed from $BACKUP_FILE"
```

## Verification Checklist

### Pre-Deployment Checklist

- [ ] Environment variables configured
- [ ] Database backups created
- [ ] SSL certificates valid
- [ ] Load balancer configured
- [ ] Monitoring systems active
- [ ] Error reporting configured
- [ ] Security scans completed
- [ ] Performance benchmarks established

### Post-Deployment Verification

```bash
# Health checks
curl -f https://api.co2marketplace.com/api/health

# Functionality tests
npm run test:e2e --env=production

# Performance tests
npm run test:load

# Security tests
npm run test:security

# Monitor first hour
./scripts/monitor-deployment.sh
```

## Troubleshooting

### Common Issues

**Database Connection Errors:**
```bash
# Check connection
psql -h $DB_HOST -U $DB_USER -d $DB_DB -c "SELECT version();"

# Check pool status
SELECT * FROM pg_stat_activity WHERE state = 'active';
```

**High Memory Usage:**
```bash
# Node.js process
node --inspect=0.0.0.0 dist/index.js

# System resources
top -p node
free -h
```

**Blockchain Sync Issues:**
```bash
# Check contract interaction
npx hardhat console --network polygon_mumbai

# Verify contract address
npx hardhat verify --network polygon_mumbai <contract-address>
```

### Emergency Procedures

1. **Database Outage**: Activate read-only mode, serve from cache
2. **Blockchain Issues**: Pause smart contract operations, use queue
3. **High Load**: Enable rate limiting, scale horizontally
4. **Security Incident**: Rotate secrets, analyze logs, notify users

This deployment guide provides comprehensive instructions for deploying the CO2 Carbon Credit Marketplace across different environments, ensuring reliability, security, and maintainability.