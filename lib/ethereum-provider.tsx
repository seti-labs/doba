"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ethers } from "ethers";

// Network configurations
export interface NetworkConfig {
	id: string;
	name: string;
	chainId: number;
	rpcUrl: string;
	wssUrl?: string;
	nativeCurrency: {
		name: string;
		symbol: string;
		decimals: number;
	};
	blockExplorer: string;
	isTestnet: boolean;
}

export const MOONBASE_ALPHA: NetworkConfig = {
	id: "moonbase",
	name: "Moonbase Alpha",
	chainId: 1287,
	rpcUrl: "https://rpc.api.moonbase.moonbeam.network",
	wssUrl: "wss://wss.api.moonbase.moonbeam.network",
	nativeCurrency: {
		name: "DEV",
		symbol: "DEV",
		decimals: 18,
	},
	blockExplorer: "https://moonbase.moonscan.io",
	isTestnet: true,
};

export const MOONBEAM: NetworkConfig = {
	id: "moonbeam",
	name: "Moonbeam",
	chainId: 1284,
	rpcUrl: "https://rpc.api.moonbeam.network",
	wssUrl: "wss://wss.api.moonbeam.network",
	nativeCurrency: {
		name: "GLMR",
		symbol: "GLMR",
		decimals: 18,
	},
	blockExplorer: "https://moonscan.io",
	isTestnet: false,
};

export const SUPPORTED_NETWORKS: NetworkConfig[] = [MOONBASE_ALPHA, MOONBEAM];

// Context types
interface EthereumContextValue {
	// Connection state
	isConnected: boolean;
	isConnecting: boolean;
	account: string | null;
	chainId: number | null;

	// Provider
	provider: ethers.BrowserProvider | null;
	signer: ethers.Signer | null;

	// Network
	currentNetwork: NetworkConfig | null;
	supportedNetworks: NetworkConfig[];

	// Actions
	connect: () => Promise<void>;
	disconnect: () => void;
	switchNetwork: (chainId: number) => Promise<void>;

	// Balance
	balance: string | null;
	refreshBalance: () => Promise<void>;
}

const EthereumContext = createContext<EthereumContextValue | null>(null);

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retry: 3,
			retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
			staleTime: 5 * 60 * 1000,
			refetchOnWindowFocus: false,
		},
	},
});

export function EthereumProvider({
	children,
	defaultNetwork = MOONBASE_ALPHA,
}: {
	children: React.ReactNode;
	defaultNetwork?: NetworkConfig;
}) {
	const [isConnected, setIsConnected] = useState(false);
	const [isConnecting, setIsConnecting] = useState(false);
	const [account, setAccount] = useState<string | null>(null);
	const [chainId, setChainId] = useState<number | null>(null);
	const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
	const [signer, setSigner] = useState<ethers.Signer | null>(null);
	const [balance, setBalance] = useState<string | null>(null);
	const [currentNetwork, setCurrentNetwork] = useState<NetworkConfig | null>(defaultNetwork);

	// Check if wallet is installed
	const isMetaMaskInstalled = useCallback(() => {
		return typeof window !== "undefined" && typeof window.ethereum !== "undefined";
	}, []);

	// Refresh balance
	const refreshBalance = useCallback(async () => {
		if (!provider || !account) return;

		try {
			const balanceWei = await provider.getBalance(account);
			const balanceEth = ethers.formatEther(balanceWei);
			setBalance(balanceEth);
		} catch (error) {
			console.error("Error fetching balance:", error);
		}
	}, [provider, account]);

	// Connect wallet
	const connect = useCallback(async () => {
		if (!isMetaMaskInstalled()) {
			window.open("https://metamask.io/download/", "_blank");
			return;
		}

		setIsConnecting(true);
		try {
			const browserProvider = new ethers.BrowserProvider(window.ethereum);
			const accounts = await browserProvider.send("eth_requestAccounts", []);

			if (accounts.length > 0) {
				const userAccount = accounts[0];
				const network = await browserProvider.getNetwork();
				const userSigner = await browserProvider.getSigner();

				setProvider(browserProvider);
				setSigner(userSigner);
				setAccount(userAccount);
				setChainId(Number(network.chainId));
				setIsConnected(true);

				// Find matching network config
				const matchedNetwork = SUPPORTED_NETWORKS.find(
					(net) => net.chainId === Number(network.chainId)
				);
				setCurrentNetwork(matchedNetwork || defaultNetwork);

				// Fetch balance
				const balanceWei = await browserProvider.getBalance(userAccount);
				setBalance(ethers.formatEther(balanceWei));
			}
		} catch (error) {
			console.error("Error connecting wallet:", error);
		} finally {
			setIsConnecting(false);
		}
	}, [isMetaMaskInstalled, defaultNetwork]);

	// Disconnect wallet
	const disconnect = useCallback(() => {
		setIsConnected(false);
		setAccount(null);
		setChainId(null);
		setProvider(null);
		setSigner(null);
		setBalance(null);
	}, []);

	// Switch network
	const switchNetwork = useCallback(async (targetChainId: number) => {
		if (!window.ethereum) return;

		const targetNetwork = SUPPORTED_NETWORKS.find((net) => net.chainId === targetChainId);
		if (!targetNetwork) return;

		try {
			await window.ethereum.request({
				method: "wallet_switchEthereumChain",
				params: [{ chainId: `0x${targetChainId.toString(16)}` }],
			});
		} catch (error: any) {
			// If network doesn't exist, add it
			if (error.code === 4902) {
				try {
					await window.ethereum.request({
						method: "wallet_addEthereumChain",
						params: [
							{
								chainId: `0x${targetChainId.toString(16)}`,
								chainName: targetNetwork.name,
								nativeCurrency: targetNetwork.nativeCurrency,
								rpcUrls: [targetNetwork.rpcUrl],
								blockExplorerUrls: [targetNetwork.blockExplorer],
							},
						],
					});
				} catch (addError) {
					console.error("Error adding network:", addError);
				}
			} else {
				console.error("Error switching network:", error);
			}
		}
	}, []);

	// Listen for account changes
	useEffect(() => {
		if (!window.ethereum) return;

		const handleAccountsChanged = (accounts: string[]) => {
			if (accounts.length === 0) {
				disconnect();
			} else {
				setAccount(accounts[0]);
				refreshBalance();
			}
		};

		const handleChainChanged = (chainIdHex: string) => {
			const newChainId = parseInt(chainIdHex, 16);
			setChainId(newChainId);

			const matchedNetwork = SUPPORTED_NETWORKS.find((net) => net.chainId === newChainId);
			setCurrentNetwork(matchedNetwork || defaultNetwork);

			// Refresh provider and signer
			if (window.ethereum) {
				const newProvider = new ethers.BrowserProvider(window.ethereum);
				setProvider(newProvider);
				newProvider.getSigner().then(setSigner);
				refreshBalance();
			}
		};

		window.ethereum.on("accountsChanged", handleAccountsChanged);
		window.ethereum.on("chainChanged", handleChainChanged);

		return () => {
			if (window.ethereum.removeListener) {
				window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
				window.ethereum.removeListener("chainChanged", handleChainChanged);
			}
		};
	}, [disconnect, refreshBalance, defaultNetwork]);

	// Auto-connect if previously connected
	useEffect(() => {
		if (isMetaMaskInstalled() && window.ethereum && !isConnected) {
			window.ethereum
				.request({ method: "eth_accounts" })
				.then((accounts: string[]) => {
					if (accounts.length > 0) {
						connect();
					}
				})
				.catch(console.error);
		}
	}, [isMetaMaskInstalled, isConnected, connect]);

	const value: EthereumContextValue = {
		isConnected,
		isConnecting,
		account,
		chainId,
		provider,
		signer,
		currentNetwork,
		supportedNetworks: SUPPORTED_NETWORKS,
		connect,
		disconnect,
		switchNetwork,
		balance,
		refreshBalance,
	};

	return (
		<QueryClientProvider client={queryClient}>
			<EthereumContext.Provider value={value}>
				{children}
			</EthereumContext.Provider>
		</QueryClientProvider>
	);
}

// Hook to use Ethereum context
export function useEthereum() {
	const context = useContext(EthereumContext);
	if (!context) {
		throw new Error("useEthereum must be used within EthereumProvider");
	}
	return context;
}

// Type declarations for window.ethereum
declare global {
	interface Window {
		ethereum?: any;
	}
}
