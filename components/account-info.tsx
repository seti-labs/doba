"use client";

import { useEthereum } from "@/lib/ethereum-provider";
import { Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function AccountInfo() {
	const { account, balance, currentNetwork, isConnected } = useEthereum();
	const [copied, setCopied] = useState(false);

	if (!isConnected || !account) {
		return (
			<Card className="p-6">
				<p className="text-muted-foreground text-center">
					Please connect your wallet to view account information.
				</p>
			</Card>
		);
	}

	const handleCopy = () => {
		navigator.clipboard.writeText(account);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	const shortenAddress = (address: string) => {
		return `${address.slice(0, 10)}...${address.slice(-8)}`;
	};

	return (
		<Card className="p-6 space-y-4">
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-semibold">Account Information</h3>
				{currentNetwork && (
					<span className="text-xs px-2 py-1 bg-primary/10 rounded-full">
						{currentNetwork.name}
					</span>
				)}
			</div>

			<div className="space-y-3">
				<div>
					<label className="text-sm text-muted-foreground">Address</label>
					<div className="flex items-center gap-2 mt-1">
						<code className="text-sm font-mono bg-muted px-3 py-2 rounded flex-1">
							{shortenAddress(account)}
						</code>
						<Button
							variant="ghost"
							size="icon"
							onClick={handleCopy}
							className="h-9 w-9"
							title="Copy address"
						>
							{copied ? (
								<span className="text-xs">✓</span>
							) : (
								<Copy className="w-4 h-4" />
							)}
						</Button>
						{currentNetwork && (
							<Button
								variant="ghost"
								size="icon"
								onClick={() => window.open(`${currentNetwork.blockExplorer}/address/${account}`, "_blank")}
								className="h-9 w-9"
								title="View on explorer"
							>
								<ExternalLink className="w-4 h-4" />
							</Button>
						)}
					</div>
				</div>

				<div>
					<label className="text-sm text-muted-foreground">Balance</label>
					<div className="mt-1 bg-muted px-3 py-2 rounded">
						<p className="text-lg font-semibold">
							{balance ? `${parseFloat(balance).toFixed(4)} ${currentNetwork?.nativeCurrency.symbol}` : "Loading..."}
						</p>
					</div>
				</div>

				<div>
					<label className="text-sm text-muted-foreground">Full Address</label>
					<div className="mt-1 bg-muted px-3 py-2 rounded break-all">
						<code className="text-xs">{account}</code>
					</div>
				</div>
			</div>
		</Card>
	);
}
