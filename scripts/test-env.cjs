const dotenv = require('dotenv');
const { ethers } = require('ethers');

dotenv.config();

async function main() {
  // Check if private key is loaded
  if (!process.env.PRIVATE_KEY) {
    console.error("❌ PRIVATE_KEY is not set in .env file");
    return;
  }
  console.log("✅ PRIVATE_KEY is set");
  console.log("Private key value:", process.env.PRIVATE_KEY);

  // Check if Alchemy API key is loaded
  if (!process.env.ALCHEMY_API_KEY) {
    console.error("❌ ALCHEMY_API_KEY is not set in .env file");
    return;
  }
  console.log("✅ ALCHEMY_API_KEY is set");
  console.log("Alchemy API key value:", process.env.ALCHEMY_API_KEY);

  // Try to create a wallet with the private key
  try {
    // Ensure private key has 0x prefix
    const privateKey = process.env.PRIVATE_KEY.startsWith('0x') 
      ? process.env.PRIVATE_KEY 
      : `0x${process.env.PRIVATE_KEY}`;
    
    console.log("Using private key:", privateKey);
    
    const wallet = new ethers.Wallet(privateKey);
    console.log("✅ Private key is valid");
    console.log("Wallet address:", wallet.address);

    // Try to connect to Sepolia network
    const provider = new ethers.JsonRpcProvider(`https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`);
    const connectedWallet = wallet.connect(provider);
    console.log("✅ Successfully connected to Sepolia network");
    
    // Get wallet balance
    const balance = await provider.getBalance(wallet.address);
    console.log("Wallet balance:", ethers.formatEther(balance), "ETH");
    
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 