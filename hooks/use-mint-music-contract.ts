"use client";

import { useEthereum } from "@/lib/ethereum-provider";
import { ethers } from "ethers";
import { useCallback, useState } from "react";

// MintMusic contract ABI (minimal interface for frontend)
const MINT_MUSIC_ABI = [
	// View functions
	"function artist() external view returns (address)",
	"function supplyCap() external view returns (uint256)",
	"function totalMinted() external view returns (uint256)",
	"function remainingSupply() external view returns (uint256)",
	"function tokenURI(uint256 tokenId) external view returns (string memory)",
	"function balanceOf(address owner) external view returns (uint256)",
	"function ownerOf(uint256 tokenId) external view returns (address)",
	"function royaltyInfo(uint256 tokenId, uint256 salePrice) external view returns (address receiver, uint256 royaltyAmount)",

	// State-changing functions
	"function mint(address to) external returns (uint256)",
	"function mintBatch(address to, uint256 quantity) external",
	"function approve(address to, uint256 tokenId) external",
	"function transferFrom(address from, address to, uint256 tokenId) external",
	"function safeTransferFrom(address from, address to, uint256 tokenId) external",
	"function setApprovalForAll(address operator, bool approved) external",

	// Events
	"event TrackMinted(address indexed to, uint256 indexed tokenId)",
	"event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
];

// Contract address from environment
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS || "0x5C1244373Dc747f6B23B956212c796673A0Aa77f";

export function useMintMusicContract() {
	const { provider, signer, account, isConnected } = useEthereum();
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Get contract instance (read-only with provider, writable with signer)
	const getContract = useCallback((needsSigner = false) => {
		if (!provider) return null;

		const contractProvider = needsSigner && signer ? signer : provider;
		return new ethers.Contract(CONTRACT_ADDRESS, MINT_MUSIC_ABI, contractProvider);
	}, [provider, signer]);

	// Get contract info
	const getContractInfo = useCallback(async () => {
		const contract = getContract();
		if (!contract) throw new Error("Contract not available");

		const [artist, supplyCap, totalMinted, remainingSupply] = await Promise.all([
			contract.artist(),
			contract.supplyCap(),
			contract.totalMinted(),
			contract.remainingSupply(),
		]);

		return {
			artist,
			supplyCap: supplyCap.toString(),
			totalMinted: totalMinted.toString(),
			remainingSupply: remainingSupply.toString(),
		};
	}, [getContract]);

	// Get token metadata
	const getTokenMetadata = useCallback(async (tokenId: number) => {
		const contract = getContract();
		if (!contract) throw new Error("Contract not available");

		const uri = await contract.tokenURI(tokenId);

		// Decode Base64 data URI
		if (uri.startsWith("data:application/json;base64,")) {
			const base64Data = uri.replace("data:application/json;base64,", "");
			const jsonString = atob(base64Data);
			return JSON.parse(jsonString);
		}

		return null;
	}, [getContract]);

	// Get user's NFT balance
	const getBalance = useCallback(async (address?: string) => {
		const contract = getContract();
		if (!contract) throw new Error("Contract not available");

		const targetAddress = address || account;
		if (!targetAddress) throw new Error("No address provided");

		const balance = await contract.balanceOf(targetAddress);
		return balance.toString();
	}, [getContract, account]);

	// Get royalty info for a token
	const getRoyaltyInfo = useCallback(async (tokenId: number, salePrice: string) => {
		const contract = getContract();
		if (!contract) throw new Error("Contract not available");

		const salePriceWei = ethers.parseEther(salePrice);
		const [receiver, royaltyAmount] = await contract.royaltyInfo(tokenId, salePriceWei);

		return {
			receiver,
			royaltyAmount: ethers.formatEther(royaltyAmount),
			royaltyPercentage: (Number(ethers.formatEther(royaltyAmount)) / Number(salePrice) * 100).toFixed(2),
		};
	}, [getContract]);

	// Mint a single NFT
	const mint = useCallback(async (toAddress?: string) => {
		setIsLoading(true);
		setError(null);

		try {
			const contract = getContract(true);
			if (!contract) throw new Error("Contract not available");
			if (!account && !toAddress) throw new Error("No address provided");

			const recipient = toAddress || account!;
			const tx = await contract.mint(recipient);
			const receipt = await tx.wait();

			// Find TrackMinted event to get token ID
			const event = receipt.logs
				.map((log: any) => {
					try {
						return contract.interface.parseLog(log);
					} catch {
						return null;
					}
				})
				.find((e: any) => e?.name === "TrackMinted");

			const tokenId = event?.args?.tokenId?.toString();

			return {
				success: true,
				transactionHash: receipt.hash,
				tokenId,
			};
		} catch (err: any) {
			const errorMessage = err.message || "Failed to mint NFT";
			setError(errorMessage);
			return {
				success: false,
				error: errorMessage,
			};
		} finally {
			setIsLoading(false);
		}
	}, [getContract, account]);

	// Batch mint NFTs
	const mintBatch = useCallback(async (quantity: number, toAddress?: string) => {
		setIsLoading(true);
		setError(null);

		try {
			const contract = getContract(true);
			if (!contract) throw new Error("Contract not available");
			if (!account && !toAddress) throw new Error("No address provided");

			const recipient = toAddress || account!;
			const tx = await contract.mintBatch(recipient, quantity);
			const receipt = await tx.wait();

			return {
				success: true,
				transactionHash: receipt.hash,
				quantity,
			};
		} catch (err: any) {
			const errorMessage = err.message || "Failed to batch mint NFTs";
			setError(errorMessage);
			return {
				success: false,
				error: errorMessage,
			};
		} finally {
			setIsLoading(false);
		}
	}, [getContract, account]);

	// Transfer NFT
	const transfer = useCallback(async (tokenId: number, toAddress: string) => {
		setIsLoading(true);
		setError(null);

		try {
			const contract = getContract(true);
			if (!contract) throw new Error("Contract not available");
			if (!account) throw new Error("Not connected");

			const tx = await contract.safeTransferFrom(account, toAddress, tokenId);
			const receipt = await tx.wait();

			return {
				success: true,
				transactionHash: receipt.hash,
			};
		} catch (err: any) {
			const errorMessage = err.message || "Failed to transfer NFT";
			setError(errorMessage);
			return {
				success: false,
				error: errorMessage,
			};
		} finally {
			setIsLoading(false);
		}
	}, [getContract, account]);

	// Approve NFT for transfer
	const approve = useCallback(async (tokenId: number, spenderAddress: string) => {
		setIsLoading(true);
		setError(null);

		try {
			const contract = getContract(true);
			if (!contract) throw new Error("Contract not available");

			const tx = await contract.approve(spenderAddress, tokenId);
			const receipt = await tx.wait();

			return {
				success: true,
				transactionHash: receipt.hash,
			};
		} catch (err: any) {
			const errorMessage = err.message || "Failed to approve NFT";
			setError(errorMessage);
			return {
				success: false,
				error: errorMessage,
			};
		} finally {
			setIsLoading(false);
		}
	}, [getContract]);

	return {
		// State
		isLoading,
		error,
		isConnected,
		contractAddress: CONTRACT_ADDRESS,

		// Read functions
		getContractInfo,
		getTokenMetadata,
		getBalance,
		getRoyaltyInfo,

		// Write functions
		mint,
		mintBatch,
		transfer,
		approve,
	};
}
