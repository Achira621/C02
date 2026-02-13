#!/bin/bash

# CO2 Marketplace - Testnet Deployment Script
# This script deploys the smart contracts to Polygon Mumbai testnet

set -e  # Exit on any error

echo "🚀 Starting CO2 Marketplace Testnet Deployment..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create one with the following variables:"
    echo "   PRIVATE_KEY=your_private_key_here"
    echo "   POLYGONSCAN_API_KEY=your_polygonscan_api_key_here"
    echo "   RPC_URL=https://rpc-mumbai.maticvigil.com"
    exit 1
fi

# Load environment variables
source .env

# Check required environment variables
if [ -z "$PRIVATE_KEY" ]; then
    echo "❌ PRIVATE_KEY not set in .env file"
    exit 1
fi

echo "📡 Network: Polygon Mumbai Testnet"
echo "🔑 Deployer Address: $(echo $PRIVATE_KEY | cut -c1-66 | tr '[:lower:]' '[:upper:]')...$(echo $PRIVATE_KEY | tail -c 40)"

# Navigate to contracts directory
cd contracts

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing contract dependencies..."
    npm install
fi

# Compile contracts
echo "🔨 Compiling contracts..."
npm run compile

# Deploy contracts
echo "🚀 Deploying contracts..."
npx hardhat run scripts/deploy-enhanced.js --network polygon_mumbai

# Verify deployment
echo "✅ Deployment completed!"
echo ""
echo "📋 Contract Deployment Summary:"
if [ -f "../deployments.json" ]; then
    node -e "
    const deployments = require('./deployments.json');
    if (deployments.polygon_mumbai) {
      const d = deployments.polygon_mumbai;
      console.log('   Network: Polygon Mumbai Testnet');
      console.log('   Contract: ' + d.contractName);
      console.log('   Address: ' + d.address);
      console.log('   Transaction: ' + d.transactionHash);
      console.log('   Deployed: ' + d.deployedAt);
    }
  "
fi

echo ""
echo "🔗 Useful Links:"
if [ -f "../deployments.json" ]; then
    node -e "
    const deployments = require('./deployments.json');
    if (deployments.polygon_mumbai) {
      const address = deployments.polygon_mumbai.address;
      console.log('   Polygonscan: https://mumbai.polygonscan.com/address/' + address);
      console.log('   Mumbai Faucet: https://faucet.polygon.technology/');
    }
  "
fi

echo ""
echo "🎉 Testnet deployment complete!"
echo "💡 Next steps:"
echo "   1. Update frontend .env with contract address"
echo "   2. Run end-to-end tests: npm run test:e2e"
echo "   3. Start development servers: npm run dev"