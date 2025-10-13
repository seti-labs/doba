"use client";

import Link from "next/link";
import { Palette, Search, Plus, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NetworkStatus } from "@/components/network-status";
import dynamic from "next/dynamic";

// Lazy load heavy Web3 components
const ConnectWallet = dynamic(() => import("@/components/connect-wallet.dedot").then(mod => ({ default: mod.ConnectWallet })), {
	ssr: false,
	loading: () => <Button variant="outline" size="sm">Connect Wallet</Button>
});

const AccountInfo = dynamic(() => import("@/components/account-info.dedot").then(mod => ({ default: mod.AccountInfo })), {
	ssr: false,
	loading: () => <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
});

export function Navigation() {
	return (
		<nav className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-50">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex justify-between items-center h-16">
					{/* Logo and Navigation */}
					<div className="flex items-center space-x-8">
						<Link href="/" className="flex items-center space-x-2">
							<Palette className="h-8 w-8 text-blue-600" />
							<span className="text-xl font-bold text-gray-900">DOBA</span>
						</Link>

						<div className="hidden md:flex items-center space-x-6">
							<Link
								href="/explore"
								className="text-gray-700 hover:text-gray-900 transition-colors flex items-center space-x-1"
							>
								<Search className="h-4 w-4" />
								<span>Explore</span>
							</Link>
							<Link
								href="/create"
								className="text-gray-700 hover:text-gray-900 transition-colors flex items-center space-x-1"
							>
								<Plus className="h-4 w-4" />
								<span>Create</span>
							</Link>
							<Link
								href="/profile"
								className="text-gray-700 hover:text-gray-900 transition-colors flex items-center space-x-1"
							>
								<User className="h-4 w-4" />
								<span>Profile</span>
							</Link>
						</div>
					</div>

					{/* Network Status and Wallet Connection */}
					<div className="flex items-center space-x-4">
						<NetworkStatus
							networkId="paseo"
							rpcEndpoint="wss://paseo.dotters.network"
							className="hidden sm:flex"
						/>
						<ConnectWallet />
					</div>
				</div>
			</div>
		</nav>
	);
}