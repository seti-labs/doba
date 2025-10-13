"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Upload, X, Plus, Info } from "lucide-react";
import dynamic from "next/dynamic";

// Lazy load heavy Web3 components
const AddressInput = dynamic(() => import("@/components/address-input.dedot").then(mod => ({ default: mod.AddressInput })), {
	ssr: false,
	loading: () => <Input placeholder="Loading address input..." disabled />
});

interface NFTAttribute {
	id: string;
	trait_type: string;
	value: string;
}

interface NFTFormData {
	name: string;
	description: string;
	image: File | null;
	imagePreview: string;
	attributes: NFTAttribute[];
	royalty: string;
	royaltyRecipient: string;
	collection: string;
	supply: string;
}

const initialFormData: NFTFormData = {
	name: "",
	description: "",
	image: null,
	imagePreview: "",
	attributes: [],
	royalty: "5",
	royaltyRecipient: "",
	collection: "",
	supply: "1"
};

export function CreatePage() {
	const [formData, setFormData] = useState<NFTFormData>(initialFormData);
	const [isUploading, setIsUploading] = useState(false);
	const [currentAttribute, setCurrentAttribute] = useState({ trait_type: "", value: "" });

	// Handle file upload
	const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (file) {
			// Validate file type
			if (!file.type.startsWith("image/")) {
				alert("Please upload a valid image file");
				return;
			}

			// Validate file size (max 10MB)
			if (file.size > 10 * 1024 * 1024) {
				alert("File size must be less than 10MB");
				return;
			}

			const reader = new FileReader();
			reader.onload = (e) => {
				setFormData(prev => ({
					...prev,
					image: file,
					imagePreview: e.target?.result as string
				}));
			};
			reader.readAsDataURL(file);
		}
	}, []);

	// Handle drag and drop
	const handleDrop = useCallback((event: React.DragEvent) => {
		event.preventDefault();
		const file = event.dataTransfer.files[0];
		if (file) {
			handleFileUpload({ target: { files: [file] } } as any);
		}
	}, [handleFileUpload]);

	const handleDragOver = useCallback((event: React.DragEvent) => {
		event.preventDefault();
	}, []);

	// Add attribute
	const addAttribute = () => {
		if (currentAttribute.trait_type && currentAttribute.value) {
			const newAttribute: NFTAttribute = {
				id: Date.now().toString(),
				...currentAttribute
			};
			setFormData(prev => ({
				...prev,
				attributes: [...prev.attributes, newAttribute]
			}));
			setCurrentAttribute({ trait_type: "", value: "" });
		}
	};

	// Remove attribute
	const removeAttribute = (id: string) => {
		setFormData(prev => ({
			...prev,
			attributes: prev.attributes.filter(attr => attr.id !== id)
		}));
	};

	// Handle form submission
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!formData.image) {
			alert("Please upload an image");
			return;
		}

		if (!formData.name.trim()) {
			alert("Please provide a name for your NFT");
			return;
		}

		setIsUploading(true);

		try {
			// In a real implementation, this would:
			// 1. Upload image to IPFS (Pinata/Web3.Storage)
			// 2. Create metadata JSON
			// 3. Upload metadata to IPFS
			// 4. Call smart contract to mint NFT

			console.log("Minting NFT with data:", formData);

			// Simulate API call
			await new Promise(resolve => setTimeout(resolve, 2000));

			alert("NFT minted successfully!");
			setFormData(initialFormData);

		} catch (error) {
			console.error("Minting failed:", error);
			alert("Failed to mint NFT. Please try again.");
		} finally {
			setIsUploading(false);
		}
	};

	return (
		<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			<div className="mb-8">
				<h1 className="text-3xl font-bold text-gray-900 mb-4">Create NFT</h1>
				<p className="text-lg text-gray-600">
					Upload your digital artwork and create a unique NFT on the blockchain
				</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-8">
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* Left Column - Image Upload */}
					<div className="space-y-6">
						<div>
							<Label htmlFor="image" className="text-base font-medium">
								Image, Video, Audio, or 3D Model *
							</Label>
							<p className="text-sm text-gray-600 mb-4">
								File types supported: JPG, PNG, GIF, SVG, MP4, WEBM, MP3, WAV, OGG, GLB, GLTF. Max size: 10MB.
							</p>

							<div
								className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${formData.imagePreview ? "border-gray-300" : "border-gray-300 hover:border-gray-400"
									}`}
								onDrop={handleDrop}
								onDragOver={handleDragOver}
							>
								{formData.imagePreview ? (
									<div className="relative">
										<img
											src={formData.imagePreview}
											alt="Preview"
											className="max-w-full h-64 mx-auto object-contain rounded-lg"
										/>
										<Button
											type="button"
											variant="secondary"
											size="sm"
											className="mt-4"
											onClick={() => setFormData(prev => ({ ...prev, image: null, imagePreview: "" }))}
										>
											<X className="w-4 h-4 mr-2" />
											Remove
										</Button>
									</div>
								) : (
									<div>
										<Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
										<p className="text-gray-600 mb-4">
											Drag and drop your file here, or click to browse
										</p>
										<Button type="button" variant="outline">
											Choose File
										</Button>
										<input
											type="file"
											id="image"
											accept="image/*,video/*,audio/*"
											onChange={handleFileUpload}
											className="hidden"
										/>
									</div>
								)}
							</div>
						</div>

						{/* Preview Metadata */}
						{formData.name && (
							<div className="bg-gray-50 rounded-lg p-4">
								<h3 className="font-medium text-gray-900 mb-2">Preview</h3>
								<div className="bg-white rounded-lg p-4 border">
									<h4 className="font-semibold">{formData.name}</h4>
									{formData.description && (
										<p className="text-sm text-gray-600 mt-1">{formData.description}</p>
									)}
									<div className="flex flex-wrap gap-1 mt-2">
										{formData.attributes.map((attr) => (
											<Badge key={attr.id} variant="secondary" className="text-xs">
												{attr.trait_type}: {attr.value}
											</Badge>
										))}
									</div>
								</div>
							</div>
						)}
					</div>

					{/* Right Column - NFT Details */}
					<div className="space-y-6">
						{/* Basic Info */}
						<div className="space-y-4">
							<div>
								<Label htmlFor="name">Name *</Label>
								<Input
									id="name"
									value={formData.name}
									onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
									placeholder="e.g. 'Redeemable Bitcoin Card with Logomark'"
									required
								/>
							</div>

							<div>
								<Label htmlFor="description">Description</Label>
								<textarea
									id="description"
									value={formData.description}
									onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
									placeholder="Provide a detailed description of your item"
									rows={4}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>

							<div>
								<Label htmlFor="collection">Collection</Label>
								<Input
									id="collection"
									value={formData.collection}
									onChange={(e) => setFormData(prev => ({ ...prev, collection: e.target.value }))}
									placeholder="Add to existing collection or leave blank"
								/>
							</div>
						</div>

						{/* Attributes */}
						<div>
							<Label className="text-base font-medium">Attributes</Label>
							<p className="text-sm text-gray-600 mb-4">
								Textual traits that show up as rectangles
							</p>

							<div className="space-y-2">
								{formData.attributes.map((attr) => (
									<div key={attr.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
										<div className="flex space-x-2">
											<span className="font-medium">{attr.trait_type}:</span>
											<span>{attr.value}</span>
										</div>
										<Button
											type="button"
											variant="ghost"
											size="sm"
											onClick={() => removeAttribute(attr.id)}
										>
											<X className="h-4 w-4" />
										</Button>
									</div>
								))}

								<div className="flex space-x-2">
									<Input
										placeholder="Trait type (e.g. Color)"
										value={currentAttribute.trait_type}
										onChange={(e) => setCurrentAttribute(prev => ({ ...prev, trait_type: e.target.value }))}
									/>
									<Input
										placeholder="Value (e.g. Blue)"
										value={currentAttribute.value}
										onChange={(e) => setCurrentAttribute(prev => ({ ...prev, value: e.target.value }))}
									/>
									<Button
										type="button"
										variant="outline"
										size="icon"
										onClick={addAttribute}
										disabled={!currentAttribute.trait_type || !currentAttribute.value}
									>
										<Plus className="h-4 w-4" />
									</Button>
								</div>
							</div>
						</div>

						{/* Supply */}
						<div>
							<Label htmlFor="supply">Supply</Label>
							<p className="text-sm text-gray-600 mb-2">
								The number of items that can be minted
							</p>
							<Input
								id="supply"
								type="number"
								min="1"
								value={formData.supply}
								onChange={(e) => setFormData(prev => ({ ...prev, supply: e.target.value }))}
							/>
						</div>

						{/* Royalty Settings */}
						<div className="space-y-4 p-4 bg-blue-50 rounded-lg">
							<div className="flex items-center space-x-2">
								<Info className="h-5 w-5 text-blue-600" />
								<Label className="text-base font-medium">Creator Royalties</Label>
							</div>

							<div>
								<Label htmlFor="royalty">Royalty Percentage</Label>
								<p className="text-sm text-gray-600 mb-2">
									Percentage you&apos;ll receive from secondary sales
								</p>
								<div className="flex items-center space-x-2">
									<Input
										id="royalty"
										type="number"
										min="0"
										max="50"
										step="0.1"
										value={formData.royalty}
										onChange={(e) => setFormData(prev => ({ ...prev, royalty: e.target.value }))}
										className="w-24"
									/>
									<span>%</span>
								</div>
							</div>

							<div>
								<Label>Royalty Recipient</Label>
								<p className="text-sm text-gray-600 mb-2">
									Address that will receive royalty payments
								</p>
								<AddressInput
									value={formData.royaltyRecipient}
									onChange={(value) => setFormData(prev => ({ ...prev, royaltyRecipient: value }))}
									format="both"
								/>
							</div>
						</div>
					</div>
				</div>

				{/* Submit Button */}
				<div className="flex justify-end pt-6 border-t">
					<Button
						type="submit"
						size="lg"
						disabled={isUploading || !formData.image || !formData.name}
						className="px-8"
					>
						{isUploading ? "Creating NFT..." : "Create NFT"}
					</Button>
				</div>
			</form>
		</div>
	);
}