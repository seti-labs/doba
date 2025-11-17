// Simple deployment script using ethers directly
import { ethers } from 'ethers';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
	console.log("🚀 Deploying MintMusic contract to Moonbase Alpha...\n");

	// Check private key
	if (!process.env.PRIVATE_KEY) {
		console.error("❌ Error: PRIVATE_KEY not found in .env file");
		process.exit(1);
	}

	// Connect to Moonbase Alpha
	const provider = new ethers.JsonRpcProvider('https://rpc.api.moonbase.moonbeam.network');
	const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

	console.log("📍 Deploying from:", wallet.address);
	const balance = await provider.getBalance(wallet.address);
	console.log("💰 Balance:", ethers.formatEther(balance), "DEV\n");

	if (balance === 0n) {
		console.error("❌ No DEV tokens! Get some from https://faucet.moonbeam.network");
		process.exit(1);
	}

	// Load compiled contract
	const artifactPath = join(__dirname, '../artifacts/contracts/MintMusic.sol/MintMusic.json');
	const artifact = JSON.parse(readFileSync(artifactPath, 'utf8'));

	// Constructor parameters
	const trackName = "My First Track";
	const artistName = "Your Artist Name";
	const audioURI = "ipfs://QmYourAudioHash";
	const coverArtURI = "ipfs://QmYourCoverHash";
	const description = "An amazing music NFT";
	const genre = "Electronic";
	const releaseYear = 2025;
	const albumName = "Debut Album";

	console.log("📦 Deploying contract with parameters:");
	console.log("   Track:", trackName);
	console.log("   Artist:", artistName);
	console.log("   Genre:", genre);
	console.log("   Year:", releaseYear);
	console.log("\n⏳ Please wait...\n");

	// Deploy contract
	const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
	const contract = await factory.deploy(
		trackName,
		artistName,
		audioURI,
		coverArtURI,
		description,
		genre,
		releaseYear,
		albumName
	);

	console.log("⏳ Waiting for deployment confirmation...");
	await contract.waitForDeployment();

	const address = await contract.getAddress();

	console.log("\n🎉 SUCCESS! Contract deployed!");
	console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
	console.log("📍 Contract Address:", address);
	console.log("🔍 View on Moonscan: https://moonbase.moonscan.io/address/" + address);
	console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

	console.log("📋 Next Steps:");
	console.log("1. Add to .env file:");
	console.log("   NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=" + address);
	console.log("\n2. Set royalty (7%):");
	console.log("   Use Remix or run: node scripts/interact.js setRoyalty");
	console.log("\n3. Mint your first NFT:");
	console.log("   Use Remix or run: node scripts/interact.js mint <address>");
	console.log("\n4. Verify contract on Moonscan (optional)");
	console.log("   https://moonbase.moonscan.io/verifyContract");
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error("\n❌ Deployment failed:");
		console.error(error.message);
		if (error.reason) console.error("Reason:", error.reason);
		process.exit(1);
	});
