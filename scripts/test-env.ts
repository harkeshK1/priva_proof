import * as dotenv from "dotenv";
import { ethers } from "ethers";

dotenv.config();

async function main() {
  // Check if private key is loaded
  if (!process.env.PRIVATE_KEY) {
    console.error("❌ PRIVATE_KEY is not set in .env file");
    return;
  }
  console.log("✅ PRIVATE_KEY is set");

  // Check if Alchemy API key is loaded
  if (!process.env.ALCHEMY_API_KEY) {
    console.error("❌ ALCHEMY_API_KEY is not set in .env file");
    return;
  }
  console.log("✅ ALCHEMY_API_KEY is set");

  // Try to create a wallet with the private key
  try {
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY);
    console.log("✅ Private key is valid");
    console.log("Wallet address:", wallet.address);
  } catch (error) {
    console.error("❌ Invalid private key format:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 