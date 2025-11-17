// Interact with deployed MintMusic contract
import { ethers } from 'ethers';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS;

async function getContract() {
	if (!process.env.PRIVATE_KEY) {
		throw new Error("PRIVATE_KEY not found in .env file");
	}
	if (!CONTRACT_ADDRESS) {
		throw new Error("NEXT_PUBLIC_NFT_CONTRACT_ADDRESS not found in .env file");
	}

	const provider = new ethers.JsonRpcProvider('https://rpc.api.moonbase.moonbeam.network');
	const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

	const artifactPath = join(__dirname, '../artifacts/contracts/MintMusic.sol/MintMusic.json');
	const artifact = JSON.parse(readFileSync(artifactPath, 'utf8'));

	return new ethers.Contract(CONTRACT_ADDRESS, artifact.abi, wallet);
}

async function getInfo() {
	console.log("📊 Getting contract info...\n");
	const contract = await getContract();

	const artist = await contract.artist();
	const supplyCap = await contract.supplyCap();
	const totalMinted = await contract.totalMinted();
	const remaining = await contract.remainingSupply();
	const metadata = await contract.getTrackMetadata();

	console.log("📍 Contract Address:", CONTRACT_ADDRESS);
	console.log("🎨 Artist:", artist);
	console.log("📦 Supply Cap:", supplyCap.toString());
	console.log("✅ Total Minted:", totalMinted.toString());
	console.log("🎯 Remaining:", remaining.toString());
	console.log("\n🎵 Track Metadata:");
	console.log("   Name:", metadata.trackName);
	console.log("   Artist:", metadata.artistName);
	console.log("   Genre:", metadata.genre);
	console.log("   Year:", metadata.releaseYear);
	console.log("   Album:", metadata.albumName);
	console.log("   Audio URI:", metadata.audioURI);
	console.log("   Cover Art URI:", metadata.coverArtURI);
	console.log("   Description:", metadata.description);
}

async function setRoyalty(recipient, percentage) {
	console.log("💎 Setting royalty...\n");

	if (!recipient) {
		recipient = (await getContract()).runner.address;
		console.log("📍 Using deployer address:", recipient);
	}

	if (!percentage) {
		percentage = 7; // Default 7%
	}

	const basisPoints = percentage * 100; // Convert to basis points
	console.log("💰 Setting", percentage + "% royalty to:", recipient);

	const contract = await getContract();
	const tx = await contract.setRoyaltyInfo(recipient, basisPoints);
	console.log("⏳ Transaction sent:", tx.hash);

	await tx.wait();
	console.log("✅ Royalty set successfully!");

	// Verify
	const [receiver, amount] = await contract.royaltyInfo(1, ethers.parseEther("1"));
	console.log("\n✅ Verification:");
	console.log("   Recipient:", receiver);
	console.log("   Royalty on 1 DEV sale:", ethers.formatEther(amount), "DEV");
}

async function mint(toAddress) {
	console.log("🎨 Minting NFT...\n");

	const contract = await getContract();

	if (!toAddress) {
		toAddress = contract.runner.address;
		console.log("📍 Minting to deployer address:", toAddress);
	}

	const totalBefore = await contract.totalMinted();
	console.log("📊 Total minted before:", totalBefore.toString());

	console.log("⏳ Minting to:", toAddress);
	const tx = await contract.mint(toAddress);
	console.log("📝 Transaction sent:", tx.hash);

	const receipt = await tx.wait();
	console.log("✅ Minted successfully!");

	// Get token ID from event
	const event = receipt.logs.find(log => {
		try {
			return contract.interface.parseLog(log)?.name === 'TrackMinted';
		} catch {
			return false;
		}
	});

	if (event) {
		const parsed = contract.interface.parseLog(event);
		const tokenId = parsed.args.tokenId;
		console.log("🎫 Token ID:", tokenId.toString());
		console.log("🔍 View on OpenSea:", `https://testnets.opensea.io/assets/moonbase/${CONTRACT_ADDRESS}/${tokenId}`);
	}

	const totalAfter = await contract.totalMinted();
	console.log("📊 Total minted after:", totalAfter.toString());
}

async function mintBatch(toAddress, quantity) {
	console.log("🎨 Batch minting NFTs...\n");

	const contract = await getContract();

	if (!toAddress) {
		toAddress = contract.runner.address;
		console.log("📍 Minting to deployer address:", toAddress);
	}

	if (!quantity || quantity < 1) {
		quantity = 5; // Default 5
	}

	const totalBefore = await contract.totalMinted();
	console.log("📊 Total minted before:", totalBefore.toString());

	console.log("⏳ Minting", quantity, "tokens to:", toAddress);
	const tx = await contract.mintBatch(toAddress, quantity);
	console.log("📝 Transaction sent:", tx.hash);

	await tx.wait();
	console.log("✅ Batch minted successfully!");

	const totalAfter = await contract.totalMinted();
	console.log("📊 Total minted after:", totalAfter.toString());
	console.log("🎫 Tokens minted:", quantity);
}

async function setSupplyCap(newCap) {
	console.log("📦 Setting supply cap...\n");

	const contract = await getContract();
	const currentCap = await contract.supplyCap();
	const totalMinted = await contract.totalMinted();

	console.log("📊 Current cap:", currentCap.toString());
	console.log("✅ Total minted:", totalMinted.toString());

	if (!newCap) {
		console.error("❌ Error: Please provide new supply cap");
		console.log("Usage: node scripts/interact.js setSupplyCap <number>");
		return;
	}

	if (BigInt(newCap) < totalMinted) {
		console.error("❌ Error: New cap must be >= total minted (" + totalMinted.toString() + ")");
		return;
	}

	console.log("⏳ Setting new cap to:", newCap);
	const tx = await contract.setSupplyCap(newCap);
	console.log("📝 Transaction sent:", tx.hash);

	await tx.wait();
	console.log("✅ Supply cap updated!");

	const newCapValue = await contract.supplyCap();
	console.log("📦 New cap:", newCapValue.toString());
}

async function getTokenURI(tokenId) {
	console.log("🖼️  Getting token metadata...\n");

	const contract = await getContract();

	if (!tokenId) {
		console.error("❌ Error: Please provide token ID");
		console.log("Usage: node scripts/interact.js getTokenURI <tokenId>");
		return;
	}

	try {
		const uri = await contract.tokenURI(tokenId);
		console.log("📋 Token URI for #" + tokenId + ":");
		console.log(uri);

		// Decode base64 JSON
		if (uri.startsWith('data:application/json;base64,')) {
			const base64Data = uri.replace('data:application/json;base64,', '');
			const jsonString = Buffer.from(base64Data, 'base64').toString('utf8');
			const metadata = JSON.parse(jsonString);

			console.log("\n📊 Decoded Metadata:");
			console.log(JSON.stringify(metadata, null, 2));
		}
	} catch (error) {
		console.error("❌ Error:", error.message);
	}
}

async function transferArtist(newArtist) {
	console.log("👤 Transferring artist role...\n");

	const contract = await getContract();
	const currentArtist = await contract.artist();

	console.log("📊 Current artist:", currentArtist);

	if (!newArtist) {
		console.error("❌ Error: Please provide new artist address");
		console.log("Usage: node scripts/interact.js transferArtist <address>");
		return;
	}

	console.log("⏳ Transferring to:", newArtist);
	console.log("⚠️  WARNING: You will lose artist privileges!");

	const tx = await contract.transferArtist(newArtist);
	console.log("📝 Transaction sent:", tx.hash);

	await tx.wait();
	console.log("✅ Artist role transferred!");

	const updatedArtist = await contract.artist();
	console.log("👤 New artist:", updatedArtist);
}

// Main CLI handler
async function main() {
	const command = process.argv[2];
	const arg1 = process.argv[3];
	const arg2 = process.argv[4];

	console.log("🎵 MintMusic Contract Interaction\n");
	console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

	try {
		switch (command) {
			case 'info':
				await getInfo();
				break;

			case 'setRoyalty':
				await setRoyalty(arg1, arg2 ? parseFloat(arg2) : undefined);
				break;

			case 'mint':
				await mint(arg1);
				break;

			case 'mintBatch':
				await mintBatch(arg1, arg2 ? parseInt(arg2) : undefined);
				break;

			case 'setSupplyCap':
				await setSupplyCap(arg1);
				break;

			case 'getTokenURI':
				await getTokenURI(arg1);
				break;

			case 'transferArtist':
				await transferArtist(arg1);
				break;

			default:
				console.log("📚 Available Commands:\n");
				console.log("  info                              - Get contract information");
				console.log("  setRoyalty [recipient] [percent]  - Set royalty (default: your address, 7%)");
				console.log("  mint [address]                    - Mint 1 NFT (default: your address)");
				console.log("  mintBatch [address] [quantity]    - Mint multiple NFTs (default: 5)");
				console.log("  setSupplyCap <number>             - Update supply cap");
				console.log("  getTokenURI <tokenId>             - Get token metadata");
				console.log("  transferArtist <address>          - Transfer artist role");
				console.log("\n💡 Examples:");
				console.log("  node scripts/interact.js info");
				console.log("  node scripts/interact.js setRoyalty");
				console.log("  node scripts/interact.js mint");
				console.log("  node scripts/interact.js mint 0xYourAddress");
				console.log("  node scripts/interact.js mintBatch 0xYourAddress 10");
				console.log("  node scripts/interact.js setSupplyCap 1000");
				console.log("  node scripts/interact.js getTokenURI 1");
				break;
		}
	} catch (error) {
		console.error("\n❌ Error:", error.message);
		if (error.reason) console.error("Reason:", error.reason);
		process.exit(1);
	}
}

main();
