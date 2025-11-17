import hre from "hardhat";

async function main() {
	const { ethers } = hre;
	console.log("Deploying MintMusic contract to Moonbase Alpha...");

	// Constructor parameters
	const trackName = "My First Track";
	const artistName = "Your Artist Name";
	const audioURI = "ipfs://QmYourAudioHash"; // Replace with your IPFS hash
	const coverArtURI = "ipfs://QmYourCoverHash"; // Replace with your IPFS hash
	const description = "An amazing music NFT";
	const genre = "Electronic";
	const releaseYear = 2025;
	const albumName = "Debut Album";

	// Get signer
	const [deployer] = await ethers.getSigners();
	console.log("Deploying from account:", deployer.address);
	console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "DEV");

	// Deploy the contract
	const MintMusic = await ethers.getContractFactory("MintMusic");
	console.log("Deploying contract...");

	const mintMusic = await MintMusic.deploy(
		trackName,
		artistName,
		audioURI,
		coverArtURI,
		description,
		genre,
		releaseYear,
		albumName
	);

	await mintMusic.waitForDeployment();

	const address = await mintMusic.getAddress();
	console.log("\n🎉 SUCCESS! MintMusic deployed to:", address);
	console.log("📝 Transaction hash:", mintMusic.deploymentTransaction().hash);
	console.log("🔍 View on Moonscan: https://moonbase.moonscan.io/address/" + address);
	console.log("\n📋 Next steps:");
	console.log("1. Add to .env: NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=" + address);
	console.log("2. Set royalty: npx hardhat console --network moonbase");
	console.log("   const contract = await ethers.getContractAt('MintMusic', '" + address + "')");
	console.log("   await contract.setRoyaltyInfo('YOUR_ADDRESS', 700)");
	console.log("3. Mint first token: await contract.mint('COLLECTOR_ADDRESS')");
	console.log("\n4. Verify on Moonscan (optional):");
	console.log("   npx hardhat verify --network moonbase " + address + ' "' + trackName + '" "' + artistName + '" "' + audioURI + '" "' + coverArtURI + '" "' + description + '" "' + genre + '" ' + releaseYear + ' "' + albumName + '"');
}

main()
	.then(() => process.exit(0))
	.catch((error) => {
		console.error("\n❌ Error:", error.message);
		process.exit(1);
	});
