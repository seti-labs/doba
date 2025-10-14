"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Grid, List } from "lucide-react";

interface MusicNFTCard {
	id: string;
	name: string;
	artist: string;
	price: string;
	currency: string;
	coverArt: string;
	audioUrl: string;
	duration: string;
	genre: string;
	tags: string[];
}

// Mock data for Music NFTs
const mockMusicNFTs: MusicNFTCard[] = [
	{
		id: "1",
		name: "Midnight Dreams",
		artist: "ElectroSoul",
		price: "2.5",
		currency: "DOT",
		coverArt: "gradient-1",
		audioUrl: "/samples/track1.mp3",
		duration: "3:42",
		genre: "Electronic",
		tags: ["Electronic", "Ambient", "Rare"]
	},
	{
		id: "2",
		name: "Ocean Waves",
		artist: "WaveMaker",
		price: "1.8",
		currency: "DOT",
		coverArt: "gradient-2",
		audioUrl: "/samples/track2.mp3",
		duration: "4:15",
		genre: "Ambient",
		tags: ["Ambient", "Nature", "Relaxing"]
	},
	{
		id: "3",
		name: "Neon Nights",
		artist: "CyberBeats",
		price: "3.2",
		currency: "DOT",
		coverArt: "gradient-3",
		audioUrl: "/samples/track3.mp3",
		duration: "2:58",
		genre: "Synthwave",
		tags: ["Synthwave", "Retro", "Neon"]
	},
	{
		id: "4",
		name: "Geometric Patterns",
		artist: "MathRhythm",
		price: "0.9",
		currency: "DOT",
		coverArt: "gradient-4",
		audioUrl: "/samples/track4.mp3",
		duration: "5:21",
		genre: "Experimental",
		tags: ["Experimental", "Abstract", "Minimal"]
	},
	{
		id: "5",
		name: "Forest Whispers",
		artist: "NatureSounds",
		price: "2.1",
		currency: "DOT",
		coverArt: "gradient-5",
		audioUrl: "/samples/track5.mp3",
		duration: "6:03",
		genre: "Ambient",
		tags: ["Ambient", "Nature", "Organic"]
	},
	{
		id: "6",
		name: "Blockchain Symphony",
		artist: "TechComposer",
		price: "5.0",
		currency: "DOT",
		coverArt: "gradient-6",
		audioUrl: "/samples/track6.mp3",
		duration: "4:44",
		genre: "Orchestral",
		tags: ["Orchestral", "Tech", "Epic"]
	}
];

const categories = ["All", "Electronic", "Ambient", "Synthwave", "Experimental", "Orchestral", "Hip Hop", "Jazz"];
const sortOptions = ["Recently Listed", "Price: Low to High", "Price: High to Low", "Most Popular"];

export function ExplorePage() {
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedCategory, setSelectedCategory] = useState("All");
	const [sortBy, setSortBy] = useState("Recently Listed");
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
	const [filteredNFTs, setFilteredNFTs] = useState(mockMusicNFTs);

	const handleSearch = (term: string) => {
		setSearchTerm(term);
		const filtered = mockMusicNFTs.filter(nft =>
			nft.name.toLowerCase().includes(term.toLowerCase()) ||
			nft.artist.toLowerCase().includes(term.toLowerCase()) ||
			nft.genre.toLowerCase().includes(term.toLowerCase()) ||
			nft.tags.some(tag => tag.toLowerCase().includes(term.toLowerCase()))
		);
		setFilteredNFTs(filtered);
	};

	const handleCategoryChange = (category: string) => {
		setSelectedCategory(category);
		if (category === "All") {
			setFilteredNFTs(mockMusicNFTs);
		} else {
			const filtered = mockMusicNFTs.filter(nft =>
				nft.genre === category || nft.tags.includes(category)
			);
			setFilteredNFTs(filtered);
		}
	};

	const getGradientClass = (coverArt: string) => {
		const gradients: Record<string, string> = {
			"gradient-1": "bg-gradient-to-br from-purple-400 to-pink-600",
			"gradient-2": "bg-gradient-to-br from-blue-400 to-cyan-600",
			"gradient-3": "bg-gradient-to-br from-pink-400 to-red-600",
			"gradient-4": "bg-gradient-to-br from-green-400 to-blue-600",
			"gradient-5": "bg-gradient-to-br from-yellow-400 to-orange-600",
			"gradient-6": "bg-gradient-to-br from-indigo-400 to-purple-600"
		};
		return gradients[coverArt] || "bg-gray-300";
	};

	return (
		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			{/* Header */}
			<div className="mb-8">
				<h1 className="text-3xl font-bold text-gray-900 mb-4">🎵 Explore Music NFTs</h1>
				<p className="text-lg text-gray-600">
					Discover unique music tracks and support artists on the blockchain
				</p>
			</div>

			{/* Search and Filters */}
			<div className="mb-8 space-y-4">
				{/* Search Bar */}
				<div className="relative">
					<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
					<Input
						placeholder="Search tracks, artists, genres, or collections..."
						value={searchTerm}
						onChange={(e) => handleSearch(e.target.value)}
						className="pl-10 pr-4 py-3 text-lg"
					/>
				</div>

				{/* Category Filters */}
				<div className="flex flex-wrap gap-2">
					{categories.map((category) => (
						<Button
							key={category}
							variant={selectedCategory === category ? "default" : "outline"}
							size="sm"
							onClick={() => handleCategoryChange(category)}
						>
							{category}
						</Button>
					))}
				</div>

				{/* Sort and View Controls */}
				<div className="flex justify-between items-center">
					<div className="flex items-center space-x-4">
						<span className="text-sm text-gray-600">Sort by:</span>
						<select
							value={sortBy}
							onChange={(e) => setSortBy(e.target.value)}
							className="border border-gray-300 rounded-md px-3 py-1 text-sm"
						>
							{sortOptions.map((option) => (
								<option key={option} value={option}>{option}</option>
							))}
						</select>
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
			</div>

			{/* Music NFT Grid */}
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
							{/* Genre and Tags */}
							<div className="flex flex-wrap gap-1 mb-2">
								<Badge variant="default" className="text-xs bg-purple-100 text-purple-800">
									{nft.genre}
								</Badge>
								{nft.tags.slice(0, 2).map((tag) => (
									<Badge key={tag} variant="secondary" className="text-xs">
										{tag}
									</Badge>
								))}
							</div>

							{/* Track Info */}
							<h3 className="font-semibold text-gray-900 mb-1 truncate">{nft.name}</h3>
							<p className="text-gray-600 text-sm mb-3">by {nft.artist}</p>

							{/* Audio Player */}
							<div className="mb-4">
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

							{/* Price and Action */}
							<div className="flex justify-between items-center">
								<div>
									<span className="text-lg font-bold text-gray-900">
										{nft.price} {nft.currency}
									</span>
									{viewMode === "list" && (
										<span className="block text-xs text-gray-500">
											Duration: {nft.duration}
										</span>
									)}
								</div>
								<Button size="sm">
									Buy Now
								</Button>
							</div>
						</div>
					</div>
				))}
			</div>

			{/* Load More */}
			<div className="text-center mt-12">
				<Button variant="outline" size="lg">
					Load More Music
				</Button>
			</div>

			{/* Empty State */}
			{filteredNFTs.length === 0 && (
				<div className="text-center py-12">
					<div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
						<div className="text-2xl">🎵</div>
					</div>
					<h3 className="text-lg font-medium text-gray-900 mb-2">No Music Found</h3>
					<p className="text-gray-600 mb-4">
						Try adjusting your search or genre filters
					</p>
					<Button variant="outline" onClick={() => {
						setSearchTerm("");
						setSelectedCategory("All");
						setFilteredNFTs(mockMusicNFTs);
					}}>
						Clear Filters
					</Button>
				</div>
			)}
		</div>
	);
}