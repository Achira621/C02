# CO2 Carbon Credit Marketplace API Documentation

## Overview

The CO2 Carbon Credit Marketplace API provides endpoints for managing carbon credits, projects, marketplace operations, and user management. Built with Express.js and TypeScript, it offers secure, scalable access to blockchain-integrated carbon credit trading.

## Base URL

- **Development**: `http://localhost:3001`
- **Testnet**: `https://api-testnet.co2marketplace.com`
- **Production**: `https://api.co2marketplace.com`

## Authentication

All API endpoints (except health check) require JWT authentication.

### Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "MSME|VALIDATOR|BUYER|ADMIN",
  "walletAddress": "0x1234567890123456789012345678901234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "email": "user@example.com",
      "role": "MSME",
      "kycStatus": "PENDING",
      "walletAddress": "0x1234567890123456789012345678901234567890",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

## Project Management

#### Create Project
```http
POST /api/projects
```

**Request Body:**
```json
{
  "title": "Solar Panel Installation",
  "description": "Installation of 100 solar panels",
  "methodology": "AMS-II",
  "estimatedCredits": 500,
  "documents": ["file1.pdf", "file2.jpg"]
}
```

#### Get Projects
```http
GET /api/projects?page=1&limit=10&status=APPROVED
```

#### Update Project Status
```http
PUT /api/projects/:id/validate
```

**Request Body:**
```json
{
  "status": "APPROVED|REJECTED",
  "comments": "Project meets all requirements"
}
```

## Carbon Credits

#### Mint Credits
```http
POST /api/credits/mint
```

**Request Body:**
```json
{
  "projectId": "1",
  "amount": 500,
  "metadata": "Solar energy generation credits"
}
```

#### Get Credit Balance
```http
GET /api/credits/balance?userId=1
```

#### Transfer Credits
```http
POST /api/credits/transfer
```

**Request Body:**
```json
{
  "toUserId": "2",
  "creditId": "1",
  "amount": 100
}
```

## Marketplace

#### Create Listing
```http
POST /api/marketplace/listings
```

**Request Body:**
```json
{
  "creditId": "1",
  "pricePerUnit": 25.50,
  "quantity": 100
}
```

#### Get Listings
```http
GET /api/marketplace/listings?page=1&limit=20&sort=price_asc
```

#### Purchase Credits
```http
POST /api/marketplace/purchase
```

**Request Body:**
```json
{
  "listingId": "1",
  "quantity": 10
}
```

## User Management

#### Get Profile
```http
GET /api/users/profile
```

#### Update KYC Status
```http
PUT /api/users/kyc
```

**Request Body:**
```json
{
  "status": "APPROVED|REJECTED",
  "documents": ["kyc_form.pdf", "id_proof.jpg"]
}
```

## Error Responses

All endpoints return consistent error format:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": { ... }
}
```

### Common Error Codes

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Request validation failed |
| `UNAUTHORIZED` | Invalid or missing authentication |
| `FORBIDDEN` | Insufficient permissions |
| `NOT_FOUND` | Resource not found |
| `INSUFFICIENT_BALANCE` | Not enough credits available |
| `BLOCKCHAIN_ERROR` | Smart contract operation failed |
| `RATE_LIMITED` | Too many requests |

## Rate Limiting

- **Standard users**: 100 requests per minute
- **Premium users**: 500 requests per minute
- Rate limit headers included in all responses

## WebSocket Connections

Real-time updates available via WebSocket:

```javascript
const ws = new WebSocket('wss://api.co2marketplace.com/ws');

// Subscribe to marketplace updates
ws.send(JSON.stringify({
  type: 'subscribe',
  channel: 'marketplace',
  data: { creditTypes: ['renewable', 'energy'] }
}));
```

## Health Check

```http
GET /api/health
```

**Response:**
```json
{
  "status": "healthy|degraded",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "api": "healthy",
    "database": "healthy",
    "redis": "healthy",
    "blockchain": "healthy"
  },
  "version": "1.0.0",
  "uptime": 86400
}
```

## SDK Examples

### JavaScript/Node.js
```javascript
const CO2Marketplace = require('@co2-marketplace/sdk');

const client = new CO2Marketplace({
  apiKey: 'your-api-key',
  environment: 'production'
});

// Create project
const project = await client.projects.create({
  title: 'Wind Farm Project',
  description: '10 MW wind installation',
  methodology: 'AMS-III',
  estimatedCredits: 1000
});

// List credits
const listing = await client.marketplace.createListing({
  creditId: project.creditId,
  pricePerUnit: 15.75,
  quantity: 500
});
```

### Python
```python
from co2_marketplace import CO2Marketplace

client = CO2Marketplace(
    api_key='your-api-key',
    environment='production'
)

# Get marketplace data
listings = client.marketplace.get_listings(
    page=1, 
    limit=50,
    sort_by='price_asc'
)

# Purchase credits
purchase = client.marketplace.purchase(
    listing_id='listing-123',
    quantity=25
)
```

## Testing

### API Testing
```bash
# Run unit tests
npm run test:api

# Run integration tests
npm run test:integration

# Run end-to-end tests
npm run test:e2e
```

## Support

- **API Documentation**: https://docs.co2marketplace.com/api
- **Status Page**: https://status.co2marketplace.com
- **Support Email**: api-support@co2marketplace.com