import { ethers } from "hardhat";
import * as dotenv from "dotenv";
import hre from "hardhat";

dotenv.config();

async function main() {
  console.log("Starting deployment...");

  // Get the contract factory
  const IdentityVerification = await ethers.getContractFactory("IdentityVerification");
  
  // Deploy the contract
  console.log("Deploying IdentityVerification contract...");
  const identityVerification = await IdentityVerification.deploy();
  
  // Wait for deployment to finish
  await identityVerification.waitForDeployment();
  
  // Get the deployed address
  const address = await identityVerification.getAddress();
  console.log("IdentityVerification deployed to:", address);

  // Wait for a few block confirmations
  console.log("Waiting for block confirmations...");
  await identityVerification.deploymentTransaction()?.wait(5);

  // Verify the contract on Etherscan
  if (process.env.ETHERSCAN_API_KEY) {
    console.log("Verifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: address,
        constructorArguments: [],
      });
      console.log("Contract verified successfully");
    } catch (error) {
      console.error("Error verifying contract:", error);
    }
  } else {
    console.log("Skipping verification - ETHERSCAN_API_KEY not set");
  }

  // Update the .env file with the new contract address
  const envPath = ".env";
  const envContent = require("fs").readFileSync(envPath, "utf8");
  const updatedContent = envContent.replace(
    /VITE_CONTRACT_ADDRESS=.*/,
    `VITE_CONTRACT_ADDRESS=${address}`
  );
  require("fs").writeFileSync(envPath, updatedContent);
  console.log("Updated .env file with new contract address");

  console.log("Deployment complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 