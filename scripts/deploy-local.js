const hre = require("hardhat");
const dotenv = require("dotenv");
const fs = require("fs");

dotenv.config();

async function main() {
  console.log("Starting local deployment...");

  // Get the contract factory
  const IdentityVerification = await hre.ethers.getContractFactory("IdentityVerification");
  
  // Deploy the contract
  console.log("Deploying IdentityVerification contract...");
  const identityVerification = await IdentityVerification.deploy();
  
  // Wait for deployment to finish
  await identityVerification.waitForDeployment();
  
  // Get the deployed address
  const address = await identityVerification.getAddress();
  console.log("IdentityVerification deployed to:", address);

  // Update the .env file with the new contract address
  const envPath = ".env";
  const envContent = fs.readFileSync(envPath, "utf8");
  const updatedContent = envContent.replace(
    /VITE_CONTRACT_ADDRESS=.*/,
    `VITE_CONTRACT_ADDRESS=${address}`
  );
  fs.writeFileSync(envPath, updatedContent);
  console.log("Updated .env file with new contract address");

  console.log("\nLocal deployment complete!");
  console.log("Contract address:", address);
  console.log("\nTo interact with the contract:");
  console.log("1. Make sure the local node is running (npx hardhat node)");
  console.log("2. Use the contract address above in your frontend");
  console.log("3. The local network will reset when you restart the node");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 