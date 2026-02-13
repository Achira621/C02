const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying Carbon Credit Marketplace Contracts...");
  
  try {
    // Get network details
    const network = await ethers.provider.getNetwork();
    console.log(`📡 Deploying to network: ${network.name} (Chain ID: ${network.chainId})`);
    
    // Get deployer account
    const [deployer] = await ethers.getSigners();
    console.log(`👤 Deploying from account: ${deployer.address}`);
    
    // Check account balance
    const balance = await deployer.getBalance();
    console.log(`💰 Account balance: ${ethers.utils.formatEther(balance)} ETH`);
    
    // Deploy CarbonCredit contract
    console.log("📝 Deploying CarbonCredit contract...");
    const CarbonCredit = await ethers.getContractFactory("CarbonCredit");
    const carbonCredit = await CarbonCredit.deploy();
    
    // Wait for deployment confirmation
    console.log("⏳ Waiting for deployment confirmation...");
    await carbonCredit.deployed();
    
    const deploymentInfo = {
      contractName: "CarbonCredit",
      address: carbonCredit.address,
      transactionHash: carbonCredit.deployTransaction.hash,
      network: {
        name: network.name,
        chainId: network.chainId
      },
      deployer: deployer.address,
      gasUsed: carbonCredit.deployTransaction.gasLimit.toString(),
      deployedAt: new Date().toISOString(),
      blockNumber: carbonCredit.deployTransaction.blockNumber
    };
    
    console.log("✅ CarbonCredit deployed successfully!");
    console.log(`📍 Contract address: ${carbonCredit.address}`);
    console.log(`🔗 Transaction hash: ${carbonCredit.deployTransaction.hash}`);
    console.log(`⛽ Gas used: ${carbonCredit.deployTransaction.gasLimit}`);
    
    // Create deployments directory if it doesn't exist
    const deploymentsDir = path.join(__dirname, "../deployments");
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir, { recursive: true });
    }
    
    // Save deployment info
    const deploymentFile = path.join(deploymentsDir, `${network.name}.json`);
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
    
    console.log(`💾 Deployment info saved to: ${deploymentFile}`);
    
    // Save to root deployments for easy access
    const rootDeploymentFile = path.join(__dirname, "../../deployments.json");
    let allDeployments = {};
    
    if (fs.existsSync(rootDeploymentFile)) {
      allDeployments = JSON.parse(fs.readFileSync(rootDeploymentFile, "utf8"));
    }
    
    allDeployments[network.name] = deploymentInfo;
    fs.writeFileSync(rootDeploymentFile, JSON.stringify(allDeployments, null, 2));
    
    console.log("📋 Updated root deployments.json");
    
    // Verify contract on Polygonscan if API key is available
    if (process.env.POLYGONSCAN_API_KEY && network.name !== "hardhat") {
      console.log("🔍 Verifying contract on Polygonscan...");
      try {
        await hre.run("verify:verify", {
          address: carbonCredit.address,
          constructorArguments: [],
        });
        console.log("✅ Contract verified successfully!");
      } catch (error) {
        console.log("⚠️  Contract verification failed:", error.message);
      }
    }
    
    console.log("\n🎉 Deployment completed successfully!");
    console.log("\n📋 Summary:");
    console.log(`   - Network: ${network.name}`);
    console.log(`   - Contract: ${deploymentInfo.contractName}`);
    console.log(`   - Address: ${deploymentInfo.address}`);
    console.log(`   - Transaction: ${deploymentInfo.transactionHash}`);
    console.log(`   - Gas Used: ${deploymentInfo.gasUsed}`);
    
  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment script failed:", error);
    process.exit(1);
  });