const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying CarbonCredit contract...");

  // Get the contract factory
  const CarbonCredit = await ethers.getContractFactory("CarbonCredit");

  // Deploy the contract
  const carbonCredit = await CarbonCredit.deploy();
  await carbonCredit.deployed();

  console.log("CarbonCredit deployed to:", carbonCredit.address);
  console.log("Transaction hash:", carbonCredit.deployTransaction.hash);
  
  // Save deployment info
  const deploymentInfo = {
    address: carbonCredit.address,
    transactionHash: carbonCredit.deployTransaction.hash,
    network: network.name,
    deployedAt: new Date().toISOString()
  };
  
  // Write to deployment file
  const fs = require("fs");
  fs.writeFileSync(
    `deployments/${network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("Deployment info saved to deployments/${network.name}.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });