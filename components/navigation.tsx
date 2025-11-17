"use client";

import Link from "next/link";
import { Palette, Search, Plus, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import dynamic from "next/dynamic";
import { useEthereum } from "@/lib/ethereum-provider";

// Lazy load wallet component
const ConnectWallet = dynamic(() => import("@/components/connect-wallet").then(mod => ({ default: mod.ConnectWallet })), {
	ssr: false,
	loading: () => <Button variant="outline" size="sm">Connect Wallet</Button>
});

function NetworkBadge() {
	const { currentNetwork, isConnected } = useEthereum();

	if (!isConnected || !currentNetwork) return null;

	return (
		<div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
			<div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
			<span className="text-sm font-medium">{currentNetwork.name}</span>
			{currentNetwork.isTestnet && (
				<span className="text-xs px-1.5 py-0.5 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 rounded">
					Testnet
				</span>
			)}
		</div>
	);
}

export function Navigation() {
	return (
		<nav className="border-b bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex justify-between items-center h-16">
					{/* Logo and Navigation */}
					<div className="flex items-center space-x-8">
						<Link href="/" className="flex items-center space-x-2">
							<Palette className="h-8 w-8 text-primary" />
							<span className="text-xl font-bold">DOBA</span>
						</Link>

						<div className="hidden md:flex items-center space-x-6">
							<Link
								href="/explore"
								className="text-foreground/70 hover:text-foreground transition-colors flex items-center space-x-1"
							>
								<Search className="h-4 w-4" />
								<span>Explore</span>
							</Link>
							<Link
								href="/create"
								className="text-foreground/70 hover:text-foreground transition-colors flex items-center space-x-1"
							>
								<Plus className="h-4 w-4" />
								<span>Create</span>
							</Link>
							<Link
								href="/profile"
								className="text-foreground/70 hover:text-foreground transition-colors flex items-center space-x-1"
							>
								<User className="h-4 w-4" />
								<span>Profile</span>
							</Link>
						</div>
					</div>

					{/* Network Badge and Wallet Connection */}
					<div className="flex items-center space-x-4">
						<NetworkBadge />
						<ConnectWallet />
					</div>
				</div>
			</div>
		</nav>
	);
}