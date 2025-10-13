"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Grid, List } from "lucide-react";

interface NFTCard {
	id: string;
	name: string;
	creator: string;
	price: string;
	currency: string;
	image: string;
	tags: string[];
}

// Mock data for NFTs
const mockNFTs: NFTCard[] = [
	{
		id: "1",
		name: "Cosmic Wanderer #001",
		creator: "ArtistOne",
		price: "2.5",
		currency: "DOT",
		image: "gradient-1",
		tags: ["Digital Art", "Space", "Rare"]
	},
	{
		id: "2",
		name: "Ocean Dreams",
		creator: "WaveCreator",
		price: "1.8",
		currency: "DOT",
		image: "gradient-2",
		tags: ["Photography", "Nature", "Blue"]
	},
	{
		id: "3",
		name: "Neon City #42",
		creator: "CyberArt",
		price: "3.2",
		currency: "DOT",
		image: "gradient-3",
		tags: ["Cyberpunk", "City", "Neon"]
	},
	{
		id: "4",
		name: "Abstract Geometry",
		creator: "MathArt",
		price: "0.9",
		currency: "DOT",
		image: "gradient-4",
		tags: ["Abstract", "Geometry", "Minimal"]
	},
	{
		id: "5",
		name: "Forest Spirit",
		creator: "NaturePixel",
		price: "2.1",
		currency: "DOT",
		image: "gradient-5",
		tags: ["Fantasy", "Nature", "Green"]
	},
	{
		id: "6",
		name: "Blockchain Vision",
		creator: "TechVisionary",
		price: "5.0",
		currency: "DOT",
		image: "gradient-6",
		tags: ["Technology", "Blockchain", "Future"]
	}
];

const categories = ["All", "Digital Art", "Photography", "Abstract", "Fantasy", "Technology"];
const sortOptions = ["Recently Listed", "Price: Low to High", "Price: High to Low", "Most Popular"];

export function ExplorePage() {
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedCategory, setSelectedCategory] = useState("All");
	const [sortBy, setSortBy] = useState("Recently Listed");
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
	const [filteredNFTs, setFilteredNFTs] = useState(mockNFTs);

	const handleSearch = (term: string) => {
		setSearchTerm(term);
		const filtered = mockNFTs.filter(nft =>
			nft.name.toLowerCase().includes(term.toLowerCase()) ||
			nft.creator.toLowerCase().includes(term.toLowerCase()) ||
			nft.tags.some(tag => tag.toLowerCase().includes(term.toLowerCase()))
		);
		setFilteredNFTs(filtered);
	};

	const handleCategoryChange = (category: string) => {
		setSelectedCategory(category);
		if (category === "All") {
			setFilteredNFTs(mockNFTs);
		} else {
			const filtered = mockNFTs.filter(nft =>
				nft.tags.includes(category)
			);
			setFilteredNFTs(filtered);
		}
	};

	const getGradientClass = (image: string) => {
		const gradients: Record<string, string> = {
			"gradient-1": "bg-gradient-to-br from-purple-400 to-pink-600",
			"gradient-2": "bg-gradient-to-br from-blue-400 to-cyan-600",
			"gradient-3": "bg-gradient-to-br from-pink-400 to-red-600",
			"gradient-4": "bg-gradient-to-br from-green-400 to-blue-600",
			"gradient-5": "bg-gradient-to-br from-yellow-400 to-orange-600",
			"gradient-6": "bg-gradient-to-br from-indigo-400 to-purple-600"
		};
		return gradients[image] || "bg-gray-300";
	};

	return (
		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			{/* Header */}
			<div className="mb-8">
				<h1 className="text-3xl font-bold text-gray-900 mb-4">Explore NFTs</h1>
				<p className="text-lg text-gray-600">
					Discover unique digital assets from creators around the world
				</p>
			</div>

			{/* Search and Filters */}
			<div className="mb-8 space-y-4">
				{/* Search Bar */}
				<div className="relative">
					<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
					<Input
						placeholder="Search NFTs, creators, or collections..."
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

			{/* NFT Grid */}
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
						<div className={`${getGradientClass(nft.image)} ${viewMode === "list" ? "w-48 h-32" : "aspect-square"
							}`}></div>

						<div className="p-6 flex-1">
							<div className="flex flex-wrap gap-1 mb-2">
								{nft.tags.map((tag) => (
									<Badge key={tag} variant="secondary" className="text-xs">
										{tag}
									</Badge>
								))}
							</div>

							<h3 className="font-semibold text-gray-900 mb-1">{nft.name}</h3>
							<p className="text-gray-600 text-sm mb-4">by {nft.creator}</p>

							<div className="flex justify-between items-center">
								<div>
									<span className="text-lg font-bold text-gray-900">
										{nft.price} {nft.currency}
									</span>
								</div>
								<Button size="sm">
									View Details
								</Button>
							</div>
						</div>
					</div>
				))}
			</div>

			{/* Load More */}
			<div className="text-center mt-12">
				<Button variant="outline" size="lg">
					Load More NFTs
				</Button>
			</div>

			{/* Empty State */}
			{filteredNFTs.length === 0 && (
				<div className="text-center py-12">
					<div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
						<Search className="h-8 w-8 text-gray-400" />
					</div>
					<h3 className="text-lg font-medium text-gray-900 mb-2">No NFTs found</h3>
					<p className="text-gray-600 mb-4">
						Try adjusting your search or filter criteria
					</p>
					<Button variant="outline" onClick={() => {
						setSearchTerm("");
						setSelectedCategory("All");
						setFilteredNFTs(mockNFTs);
					}}>
						Clear Filters
					</Button>
				</div>
			)}
		</div>
	);
}