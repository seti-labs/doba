"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, ExternalLink, Settings, Grid, List } from "lucide-react";
import dynamic from "next/dynamic";

// Lazy load heavy Web3 components
const AccountInfo = dynamic(() => import("@/components/account-info.dedot").then(mod => ({ default: mod.AccountInfo })), {
	ssr: false,
	loading: () => <div className="w-32 h-8 bg-gray-200 rounded animate-pulse"></div>
});

interface UserMusicNFT {
	id: string;
	name: string;
	artist: string;
	collection: string;
	coverArt: string;
	audioUrl: string;
	duration: string;
	genre: string;
	price?: string;
	currency?: string;
	status: "owned" | "listed" | "sold";
	lastSale?: string;
}

// Mock user music NFTs
const mockUserNFTs: UserMusicNFT[] = [
	{
		id: "1",
		name: "My First Beat",
		artist: "Digital Artist",
		collection: "Personal Collection",
		coverArt: "gradient-1",
		audioUrl: "/samples/track1.mp3",
		duration: "3:42",
		genre: "Electronic",
		status: "owned"
	},
	{
		id: "2",
		name: "Morning Melodies",
		artist: "Digital Artist",
		collection: "Nature Sounds",
		coverArt: "gradient-2",
		audioUrl: "/samples/track2.mp3",
		duration: "4:15",
		genre: "Ambient",
		price: "2.5",
		currency: "DOT",
		status: "listed"
	},
	{
		id: "3",
		name: "Midnight Vibes",
		artist: "Digital Artist",
		collection: "Electronic Series",
		coverArt: "gradient-3",
		audioUrl: "/samples/track3.mp3",
		duration: "2:58",
		genre: "House",
		lastSale: "1.8 DOT",
		status: "sold"
	},
	{
		id: "4",
		name: "Cosmic Journey",
		artist: "Digital Artist",
		collection: "Space Sounds",
		coverArt: "gradient-4",
		audioUrl: "/samples/track4.mp3",
		duration: "5:21",
		genre: "Ambient",
		status: "owned"
	}
];

const tabs = [
	{ id: "owned", label: "Owned", count: 15 },
	{ id: "created", label: "Created", count: 8 },
	{ id: "listed", label: "Listed", count: 3 },
	{ id: "activity", label: "Activity", count: null }
];

export function ProfilePage() {
	const [activeTab, setActiveTab] = useState("owned");
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

	// Mock user address - in real app this would come from wallet connection
	const userAddress = "5F3sa2TJAWMqDhXG6jhV4N8ko9xE2Z4sQYDPoV8eP2eK7x7Y";

	const getGradientClass = (coverArt: string) => {
		const gradients: Record<string, string> = {
			"gradient-1": "bg-gradient-to-br from-purple-400 to-pink-600",
			"gradient-2": "bg-gradient-to-br from-blue-400 to-cyan-600",
			"gradient-3": "bg-gradient-to-br from-pink-400 to-red-600",
			"gradient-4": "bg-gradient-to-br from-green-400 to-blue-600"
		};
		return gradients[coverArt] || "bg-gray-300";
	};

	const getStatusBadge = (nft: UserMusicNFT) => {
		switch (nft.status) {
			case "listed":
				return <Badge className="bg-green-100 text-green-800">Listed for {nft.price} {nft.currency}</Badge>;
			case "sold":
				return <Badge variant="secondary">Sold for {nft.lastSale}</Badge>;
			default:
				return null;
		}
	};

	const filteredNFTs = mockUserNFTs.filter(nft => {
		switch (activeTab) {
			case "owned":
				return nft.status === "owned";
			case "created":
				return true; // Show all created NFTs
			case "listed":
				return nft.status === "listed";
			default:
				return true;
		}
	});

	return (
		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			{/* Profile Header */}
			<div className="mb-8">
				<div className="bg-gradient-to-r from-blue-500 to-purple-600 h-32 sm:h-48 rounded-xl mb-6"></div>

				<div className="flex flex-col sm:flex-row items-start sm:items-end space-y-4 sm:space-y-0 sm:space-x-6 -mt-16 sm:-mt-20">
					{/* Avatar */}
					<div className="w-24 h-24 sm:w-32 sm:h-32 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center">
						<div className="w-20 h-20 sm:w-28 sm:h-28 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-full flex items-center justify-center text-white text-xl sm:text-2xl font-bold">
							DA
						</div>
					</div>

					{/* Profile Info */}
					<div className="flex-1 space-y-2">
						<h1 className="text-2xl sm:text-3xl font-bold text-gray-900">🎵 Music Producer</h1>
						<div className="flex items-center space-x-2 text-gray-600">
							<AccountInfo address={userAddress} />
							<Button variant="ghost" size="sm">
								<Copy className="h-4 w-4" />
							</Button>
							<Button variant="ghost" size="sm">
								<ExternalLink className="h-4 w-4" />
							</Button>
						</div>
						<p className="text-gray-600 max-w-2xl">
							Electronic music producer exploring the intersection of sound and blockchain technology.
							Creating unique music NFTs that capture the essence of the digital audio realm.
						</p>
					</div>

					{/* Action Buttons */}
					<div className="flex space-x-3">
						<Button variant="outline">
							<Settings className="h-4 w-4 mr-2" />
							Edit Profile
						</Button>
					</div>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
				<div className="bg-white rounded-lg border p-4 text-center">
					<div className="text-2xl font-bold text-gray-900">24</div>
					<div className="text-sm text-gray-600">Tracks</div>
				</div>
				<div className="bg-white rounded-lg border p-4 text-center">
					<div className="text-2xl font-bold text-gray-900">5.2k</div>
					<div className="text-sm text-gray-600">Listeners</div>
				</div>
				<div className="bg-white rounded-lg border p-4 text-center">
					<div className="text-2xl font-bold text-gray-900">1.8k</div>
					<div className="text-sm text-gray-600">Following</div>
				</div>
				<div className="bg-white rounded-lg border p-4 text-center">
					<div className="text-2xl font-bold text-gray-900">0.00</div>
					<div className="text-sm text-gray-600">DOT Balance</div>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex items-center justify-between mb-6">
				<div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
					{tabs.map((tab) => (
						<button
							key={tab.id}
							onClick={() => setActiveTab(tab.id)}
							className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === tab.id
								? "bg-white text-gray-900 shadow-sm"
								: "text-gray-600 hover:text-gray-900"
								}`}
						>
							{tab.label}
							{tab.count && (
								<span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
									{tab.count}
								</span>
							)}
						</button>
					))}
				</div>

				<div className="flex items-center space-x-2">
					<Button
						variant={viewMode === "grid" ? "default" : "outline"}
						size="sm"
						onClick={() => setViewMode("grid")}
					>
						<Grid className="h-4 w-4" />
					</Button>
					<Button
						variant={viewMode === "list" ? "default" : "outline"}
						size="sm"
						onClick={() => setViewMode("list")}
					>
						<List className="h-4 w-4" />
					</Button>
				</div>
			</div>

			{/* Content */}
			{activeTab === "activity" ? (
				/* Activity Tab */
				<div className="space-y-4">
					<div className="bg-white rounded-lg border p-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
									<div className="w-3 h-3 bg-green-500 rounded-full"></div>
								</div>
								<div>
									<p className="font-medium">Listed "Morning Melodies" for 2.5 DOT</p>
									<p className="text-sm text-gray-600">2 hours ago</p>
								</div>
							</div>
						</div>
					</div>

					<div className="bg-white rounded-lg border p-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
									<div className="w-3 h-3 bg-blue-500 rounded-full"></div>
								</div>
								<div>
									<p className="font-medium">Sold "Midnight Vibes" for 1.8 DOT</p>
									<p className="text-sm text-gray-600">1 day ago</p>
								</div>
							</div>
						</div>
					</div>

					<div className="bg-white rounded-lg border p-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
									<div className="w-3 h-3 bg-purple-500 rounded-full"></div>
								</div>
								<div>
									<p className="font-medium">Minted "Cosmic Journey"</p>
									<p className="text-sm text-gray-600">3 days ago</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			) : (
				/* Music NFT Grid/List */
				<div className={`grid gap-6 ${viewMode === "grid"
					? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
					: "grid-cols-1"
					}`}>
					{filteredNFTs.map((nft) => (
						<div
							key={nft.id}
							className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer ${viewMode === "list" ? "flex" : ""
								}`}
						>
							{/* Cover Art */}
							<div className={`${getGradientClass(nft.coverArt)} ${viewMode === "list" ? "w-48 h-32" : "aspect-square"
								} relative flex items-center justify-center`}>
								<div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
									<div className="text-white text-4xl">🎵</div>
								</div>
								{viewMode === "grid" && (
									<div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
										{nft.duration}
									</div>
								)}
							</div>

							<div className="p-4 flex-1">
								{/* Genre Badge */}
								<div className="mb-2">
									<Badge variant="default" className="text-xs bg-purple-100 text-purple-800">
										{nft.genre}
									</Badge>
								</div>

								{/* Track Info */}
								<h3 className="font-semibold text-gray-900 mb-1 truncate">{nft.name}</h3>
								<p className="text-gray-600 text-sm mb-2">by {nft.artist}</p>
								<p className="text-gray-500 text-xs mb-3">{nft.collection}</p>

								{/* Audio Player */}
								<div className="mb-3">
									<audio
										controls
										className="w-full h-8"
										style={{ height: '32px' }}
										preload="none"
									>
										<source src={nft.audioUrl} type="audio/mpeg" />
										Your browser does not support the audio element.
									</audio>
								</div>

								{/* Status Badge */}
								{getStatusBadge(nft) && (
									<div className="mb-3">
										{getStatusBadge(nft)}
									</div>
								)}

								{/* Actions */}
								<div className="flex justify-between items-center">
									<div className="flex space-x-2">
										{nft.status === "owned" && (
											<Button size="sm" variant="outline">
												List for Sale
											</Button>
										)}
										{nft.status === "listed" && (
											<Button size="sm" variant="outline">
												Edit Listing
											</Button>
										)}
									</div>
									<Button size="sm">
										View Details
									</Button>
								</div>
							</div>
						</div>
					))}
				</div>
			)}

			{/* Empty State */}
			{filteredNFTs.length === 0 && activeTab !== "activity" && (
				<div className="text-center py-12">
					<div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
						<div className="text-2xl">🎵</div>
					</div>
					<h3 className="text-lg font-medium text-gray-900 mb-2">No music found</h3>
					<p className="text-gray-600 mb-4">
						{activeTab === "owned" && "You don't own any music NFTs yet."}
						{activeTab === "created" && "You haven't created any music NFTs yet."}
						{activeTab === "listed" && "You don't have any music NFTs listed for sale."}
					</p>
					<Button asChild>
						<a href="/create">Create Your First Track</a>
					</Button>
				</div>
			)}
		</div>
	);
}