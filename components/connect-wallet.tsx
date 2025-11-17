"use client";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { useEthereum } from "@/lib/ethereum-provider";
import { Wallet, Copy, ExternalLink, LogOut, Network } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ConnectWallet() {
	const {
		isConnected,
		isConnecting,
		account,
		balance,
		currentNetwork,
		supportedNetworks,
		connect,
		disconnect,
		switchNetwork,
	} = useEthereum();

	const [isOpen, setIsOpen] = useState(false);
	const [copied, setCopied] = useState(false);

	const handleCopy = () => {
		if (account) {
			navigator.clipboard.writeText(account);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		}
	};

	const shortenAddress = (address: string) => {
		return `${address.slice(0, 6)}...${address.slice(-4)}`;
	};

	const handleNetworkSwitch = async (chainId: number) => {
		await switchNetwork(chainId);
	};

	if (isConnected && account) {
		return (
			<Dialog open={isOpen} onOpenChange={setIsOpen}>
				<DialogTrigger asChild>
					<Button variant="outline" className="gap-2">
						<div className="flex items-center gap-2">
							<div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
							<span className="hidden sm:inline">{shortenAddress(account)}</span>
							<span className="sm:hidden">
								<Wallet className="w-4 h-4" />
							</span>
						</div>
					</Button>
				</DialogTrigger>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle>Wallet Connected</DialogTitle>
						<DialogDescription>
							Manage your wallet connection and network
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4">
						{/* Account Info */}
						<div className="space-y-2">
							<label className="text-sm font-medium">Account</label>
							<div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
								<code className="flex-1 text-sm">{account}</code>
								<Button
									variant="ghost"
									size="icon"
									onClick={handleCopy}
									className="h-8 w-8"
								>
									{copied ? (
										<span className="text-xs">✓</span>
									) : (
										<Copy className="w-4 h-4" />
									)}
								</Button>
							</div>
						</div>

						{/* Balance */}
						{balance && (
							<div className="space-y-2">
								<label className="text-sm font-medium">Balance</label>
								<div className="p-3 bg-muted rounded-lg">
									<p className="text-lg font-semibold">
										{parseFloat(balance).toFixed(4)} {currentNetwork?.nativeCurrency.symbol}
									</p>
								</div>
							</div>
						)}

						{/* Network Selection */}
						<div className="space-y-2">
							<label className="text-sm font-medium flex items-center gap-2">
								<Network className="w-4 h-4" />
								Network
							</label>
							<div className="space-y-2">
								{supportedNetworks.map((network) => (
									<button
										key={network.id}
										onClick={() => handleNetworkSwitch(network.chainId)}
										className={cn(
											"w-full p-3 rounded-lg border-2 text-left transition-colors",
											currentNetwork?.chainId === network.chainId
												? "border-primary bg-primary/5"
												: "border-border hover:border-primary/50"
										)}
									>
										<div className="flex items-center justify-between">
											<div>
												<p className="font-medium">{network.name}</p>
												<p className="text-xs text-muted-foreground">
													Chain ID: {network.chainId}
												</p>
											</div>
											{network.isTestnet && (
												<span className="text-xs px-2 py-1 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 rounded">
													Testnet
												</span>
											)}
										</div>
									</button>
								))}
							</div>
						</div>

						{/* Block Explorer */}
						{currentNetwork && (
							<Button
								variant="outline"
								className="w-full gap-2"
								onClick={() => window.open(`${currentNetwork.blockExplorer}/address/${account}`, "_blank")}
							>
								<ExternalLink className="w-4 h-4" />
								View on {currentNetwork.name} Explorer
							</Button>
						)}

						{/* Disconnect */}
						<Button
							variant="destructive"
							className="w-full gap-2"
							onClick={() => {
								disconnect();
								setIsOpen(false);
							}}
						>
							<LogOut className="w-4 h-4" />
							Disconnect
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		);
	}

	return (
		<Button
			onClick={connect}
			disabled={isConnecting}
			className="gap-2"
		>
			<Wallet className="w-4 h-4" />
			{isConnecting ? "Connecting..." : "Connect Wallet"}
		</Button>
	);
}
