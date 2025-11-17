"use client";

import { useEffect, useState } from "react";
import { useMintMusicContract } from "@/hooks/use-mint-music-contract";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink } from "lucide-react";

export function ContractInfo() {
	const { getContractInfo, contractAddress } = useMintMusicContract();
	const [info, setInfo] = useState<any>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		async function fetchInfo() {
			try {
				const data = await getContractInfo();
				setInfo(data);
			} catch (error) {
				console.error("Error fetching contract info:", error);
			} finally {
				setLoading(false);
			}
		}

		fetchInfo();
	}, [getContractInfo]);

	if (loading) {
		return (
			<Card className="p-6 space-y-4">
				<Skeleton className="h-6 w-48" />
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-full" />
				<Skeleton className="h-4 w-3/4" />
			</Card>
		);
	}

	if (!info) return null;

	return (
		<Card className="p-6 space-y-4">
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-semibold">MintMusic Contract</h3>
				<a
					href={`https://moonbase.moonscan.io/address/${contractAddress}`}
					target="_blank"
					rel="noopener noreferrer"
					className="text-sm text-primary hover:underline flex items-center gap-1"
				>
					View on Moonscan
					<ExternalLink className="w-3 h-3" />
				</a>
			</div>

			<div className="grid grid-cols-2 gap-4">
				<div>
					<p className="text-sm text-muted-foreground">Supply Cap</p>
					<p className="text-2xl font-bold">{info.supplyCap}</p>
				</div>
				<div>
					<p className="text-sm text-muted-foreground">Total Minted</p>
					<p className="text-2xl font-bold">{info.totalMinted}</p>
				</div>
				<div>
					<p className="text-sm text-muted-foreground">Remaining</p>
					<p className="text-2xl font-bold">{info.remainingSupply}</p>
				</div>
				<div>
					<p className="text-sm text-muted-foreground">Network</p>
					<p className="text-sm font-medium">Moonbase Alpha</p>
				</div>
			</div>

			<div className="pt-2 border-t">
				<p className="text-xs text-muted-foreground">
					Contract: <code className="text-xs">{contractAddress}</code>
				</p>
			</div>
		</Card>
	);
}
