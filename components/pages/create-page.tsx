"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Upload, X, Plus, Info, CheckCircle2, AlertCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { AddressInput } from "@/components/address-input";
import { useEthereum } from "@/lib/ethereum-provider";
import { useMintMusicContract } from "@/hooks/use-mint-music-contract";
import { createIPFSService, validateFileForUpload, validateCoverArt, type NFTMetadata } from "@/lib/ipfs";

// Lazy load heavy Web3 components if needed
// (AddressInput is now a simple EVM-compatible component)

interface NFTAttribute {
	id: string;
	trait_type: string;
	value: string;
}

interface NFTFormData {
	name: string;
	description: string;
	audioFile: File | null;
	audioPreview: string;
	coverArt: File | null;
	coverArtPreview: string;
	attributes: NFTAttribute[];
	royalty: string;
	royaltyRecipient: string;
	collection: string;
	supply: string;
	// Audio-specific metadata
	genre: string;
	artist: string;
	album: string;
	year: string;
	duration: number;
}

const initialFormData: NFTFormData = {
	name: "",
	description: "",
	audioFile: null,
	audioPreview: "",
	coverArt: null,
	coverArtPreview: "",
	attributes: [],
	royalty: "2.5",
	royaltyRecipient: "",
	collection: "",
	supply: "1",
	// Audio metadata defaults
	genre: "",
	artist: "",
	album: "",
	year: "",
	duration: 0,
};

export function CreatePage() {
	const { account, isConnected } = useEthereum();
	const { mint } = useMintMusicContract();
	const [formData, setFormData] = useState<NFTFormData>(initialFormData);
	const [isUploading, setIsUploading] = useState(false);
	const [currentAttribute, setCurrentAttribute] = useState({ trait_type: "", value: "" });
	const [mintingProgress, setMintingProgress] = useState<{
		step: 'idle' | 'uploading-audio' | 'uploading-cover' | 'uploading-metadata' | 'minting' | 'success' | 'error';
		message: string;
		transactionHash?: string;
		tokenId?: string;
		metadataUrl?: string;
	}>({ step: 'idle', message: '' });

	// Handle audio file upload
	const handleAudioUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (file) {
			// Validate audio file type
			if (!file.type.startsWith("audio/")) {
				alert("Please upload a valid audio file (MP3, WAV, FLAC, AAC, OGG, M4A)");
				return;
			}

			// Validate file size (max 50MB)
			if (file.size > 50 * 1024 * 1024) {
				alert("Audio file size must be less than 50MB");
				return;
			}

			const reader = new FileReader();
			reader.onload = (e) => {
				const audioUrl = e.target?.result as string;

				// Create audio element to get duration
				const audio = new Audio(audioUrl);
				audio.onloadedmetadata = () => {
					setFormData(prev => ({
						...prev,
						audioFile: file,
						audioPreview: audioUrl,
						duration: Math.round(audio.duration)
					}));
				};
			};
			reader.readAsDataURL(file);
		}
	}, []);

	// Handle cover art upload
	const handleCoverArtUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (file) {
			// Validate image file type
			if (!file.type.startsWith("image/")) {
				alert("Please upload a valid image file for cover art");
				return;
			}

			// Validate file size (max 10MB)
			if (file.size > 10 * 1024 * 1024) {
				alert("Cover art file size must be less than 10MB");
				return;
			}

			const reader = new FileReader();
			reader.onload = (e) => {
				setFormData(prev => ({
					...prev,
					coverArt: file,
					coverArtPreview: e.target?.result as string
				}));
			};
			reader.readAsDataURL(file);
		}
	}, []);

	// Handle drag and drop for audio
	const handleAudioDrop = useCallback((event: React.DragEvent) => {
		event.preventDefault();
		const file = event.dataTransfer.files[0];
		if (file && file.type.startsWith("audio/")) {
			handleAudioUpload({ target: { files: [file] } } as any);
		} else {
			alert("Please drop an audio file");
		}
	}, [handleAudioUpload]);

	// Handle drag and drop for cover art
	const handleCoverArtDrop = useCallback((event: React.DragEvent) => {
		event.preventDefault();
		const file = event.dataTransfer.files[0];
		if (file && file.type.startsWith("image/")) {
			handleCoverArtUpload({ target: { files: [file] } } as any);
		} else {
			alert("Please drop an image file for cover art");
		}
	}, [handleCoverArtUpload]);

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

		// Validation
		if (!isConnected || !account) {
			setMintingProgress({ step: 'error', message: 'Please connect your wallet first' });
			return;
		}

		if (!formData.audioFile) {
			setMintingProgress({ step: 'error', message: 'Please upload an audio file' });
			return;
		}

		if (!formData.name.trim()) {
			setMintingProgress({ step: 'error', message: 'Please enter a track name' });
			return;
		}

		// Validate audio file
		const audioValidation = validateFileForUpload(formData.audioFile);
		if (!audioValidation.valid) {
			setMintingProgress({ step: 'error', message: audioValidation.error || 'Invalid audio file' });
			return;
		}

		// Validate cover art if provided
		if (formData.coverArt) {
			const coverValidation = validateCoverArt(formData.coverArt);
			if (!coverValidation.valid) {
				setMintingProgress({ step: 'error', message: coverValidation.error || 'Invalid cover art' });
				return;
			}
		}

		setIsUploading(true);
		setMintingProgress({ step: 'idle', message: '' });

		try {
			// Initialize IPFS service
			const ipfsService = createIPFSService();

			// Step 1: Upload audio file to IPFS
			setMintingProgress({ step: 'uploading-audio', message: 'Uploading audio to IPFS...' });
			const audioResult = await ipfsService.uploadFile(formData.audioFile, `${formData.name} - Audio`);
			console.log('Audio uploaded:', audioResult);

			// Step 2: Upload cover art if provided
			let coverArtResult;
			if (formData.coverArt) {
				setMintingProgress({ step: 'uploading-cover', message: 'Uploading cover art to IPFS...' });
				coverArtResult = await ipfsService.uploadFile(formData.coverArt, `${formData.name} - Cover Art`);
				console.log('Cover art uploaded:', coverArtResult);
			}

			// Step 3: Create and upload metadata
			setMintingProgress({ step: 'uploading-metadata', message: 'Creating metadata...' });

			const attributes = formData.attributes.map(attr => ({
				trait_type: attr.trait_type,
				value: attr.value
			}));

			// Add audio-specific attributes
			if (formData.genre) attributes.push({ trait_type: 'Genre', value: formData.genre });
			if (formData.artist) attributes.push({ trait_type: 'Artist', value: formData.artist });
			if (formData.album) attributes.push({ trait_type: 'Album', value: formData.album });
			if (formData.year) attributes.push({ trait_type: 'Year', value: formData.year });
			if (formData.duration) attributes.push({ trait_type: 'Duration', value: `${Math.floor(formData.duration / 60)}:${(formData.duration % 60).toString().padStart(2, '0')}` });

			const metadata: NFTMetadata = {
				name: formData.name,
				description: formData.description,
				audio: audioResult.url,
				image: coverArtResult?.url,
				attributes,
				duration: formData.duration,
				genre: formData.genre,
				artist: formData.artist,
				album: formData.album,
				year: formData.year ? parseInt(formData.year) : undefined,
				external_url: `${window.location.origin}/nft/${encodeURIComponent(formData.name)}`
			};

			const metadataResult = await ipfsService.uploadMetadata(metadata);
			console.log('Metadata uploaded:', metadataResult);

			// Step 4: Mint NFT on-chain
			setMintingProgress({
				step: 'minting',
				message: 'Minting NFT on Moonbase Alpha...',
				metadataUrl: metadataResult.gateway
			});

			const mintResult = await mint(formData.royaltyRecipient || account);

			if (mintResult.success) {
				setMintingProgress({
					step: 'success',
					message: 'NFT minted successfully!',
					transactionHash: mintResult.transactionHash,
					tokenId: mintResult.tokenId,
					metadataUrl: metadataResult.gateway
				});

				// Reset form after 5 seconds
				setTimeout(() => {
					setFormData(initialFormData);
					setMintingProgress({ step: 'idle', message: '' });
				}, 5000);
			} else {
				throw new Error(mintResult.error || 'Minting failed');
			}

		} catch (error: any) {
			console.error('Minting failed:', error);
			setMintingProgress({
				step: 'error',
				message: error.message || 'Failed to mint NFT. Please try again.'
			});
		} finally {
			setIsUploading(false);
		}
	};

	return (
		<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
			<div className="mb-8">
				<h1 className="text-3xl font-bold text-gray-900 mb-4">🎵 Create Music NFT</h1>
				<p className="text-lg text-gray-600">
					Upload your music track and mint it as a unique NFT on the blockchain
				</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-8">
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* Left Column - Audio Upload */}
					<div className="space-y-6">
						{/* Audio File Upload */}
						<div>
							<Label htmlFor="audio" className="text-base font-medium">
								Audio File *
							</Label>
							<p className="text-sm text-gray-600 mb-4">
								Supported formats: MP3, WAV, FLAC, AAC, OGG, M4A. Max size: 50MB.
							</p>

							<div
								className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${formData.audioPreview ? "border-green-300 bg-green-50" : "border-gray-300 hover:border-gray-400"
									}`}
								onDrop={handleAudioDrop}
								onDragOver={handleDragOver}
							>
								{formData.audioPreview ? (
									<div className="relative">
										<div className="mb-4">
											<div className="text-lg font-medium mb-2">🎵 Audio Ready</div>
											<audio
												controls
												src={formData.audioPreview}
												className="w-full max-w-md mx-auto"
											>
												Your browser does not support the audio element.
											</audio>
											<p className="text-sm text-gray-600 mt-2">
												{formData.audioFile?.name} ({Math.round((formData.audioFile?.size || 0) / 1024 / 1024 * 100) / 100} MB)
												{formData.duration > 0 && ` • ${Math.floor(formData.duration / 60)}:${(formData.duration % 60).toString().padStart(2, '0')}`}
											</p>
										</div>
										<Button
											type="button"
											variant="secondary"
											size="sm"
											onClick={() => setFormData(prev => ({ ...prev, audioFile: null, audioPreview: "", duration: 0 }))}
										>
											<X className="w-4 h-4 mr-2" />
											Remove Audio
										</Button>
									</div>
								) : (
									<div>
										<Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
										<p className="text-gray-600 mb-4">
											Drag and drop your audio file here, or click to browse
										</p>
										<Button
											type="button"
											variant="outline"
											onClick={() => document.getElementById('audio')?.click()}
										>
											Choose Audio File
										</Button>
										<input
											type="file"
											id="audio"
											accept="audio/*"
											onChange={handleAudioUpload}
											className="hidden"
										/>
									</div>
								)}
							</div>
						</div>

						{/* Cover Art Upload (Optional) */}
						<div>
							<Label htmlFor="coverart" className="text-base font-medium">
								Cover Art (Optional)
							</Label>
							<p className="text-sm text-gray-600 mb-4">
								JPG, PNG, GIF, WebP. Recommended: 1000x1000px. Max size: 10MB.
							</p>

							<div
								className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${formData.coverArtPreview ? "border-blue-300 bg-blue-50" : "border-gray-300 hover:border-gray-400"
									}`}
								onDrop={handleCoverArtDrop}
								onDragOver={handleDragOver}
							>
								{formData.coverArtPreview ? (
									<div className="relative">
										<img
											src={formData.coverArtPreview}
											alt="Cover Art Preview"
											className="max-w-full h-48 mx-auto object-contain rounded-lg"
										/>
										<Button
											type="button"
											variant="secondary"
											size="sm"
											className="mt-4"
											onClick={() => setFormData(prev => ({ ...prev, coverArt: null, coverArtPreview: "" }))}
										>
											<X className="w-4 h-4 mr-2" />
											Remove Cover Art
										</Button>
									</div>
								) : (
									<div>
										<Upload className="mx-auto h-8 w-8 text-gray-400 mb-3" />
										<p className="text-gray-600 mb-3 text-sm">
											Add cover art for your music NFT
										</p>
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={() => document.getElementById('coverart')?.click()}
										>
											Choose Image
										</Button>
										<input
											type="file"
											id="coverart"
											accept="image/*"
											onChange={handleCoverArtUpload}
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
								<Label htmlFor="name">Track Name *</Label>
								<Input
									id="name"
									value={formData.name}
									onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
									placeholder="e.g. 'Midnight Dreamscape'"
									required
								/>
							</div>

							<div>
								<Label htmlFor="description">Description</Label>
								<textarea
									id="description"
									value={formData.description}
									onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
									placeholder="Describe your music, inspiration, or story behind this track"
									rows={4}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>
						</div>

						{/* Audio Metadata */}
						<div className="space-y-4 p-4 bg-gray-50 rounded-lg">
							<Label className="text-base font-medium text-black">🎵 Audio Details</Label>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label htmlFor="artist">Artist Name *</Label>
									<Input
										id="artist"
										value={formData.artist}
										onChange={(e) => setFormData(prev => ({ ...prev, artist: e.target.value }))}
										placeholder="Artist or band name"
										required
									/>
								</div>

								<div>
									<Label htmlFor="genre">Genre</Label>
									<Input
										id="genre"
										value={formData.genre}
										onChange={(e) => setFormData(prev => ({ ...prev, genre: e.target.value }))}
										placeholder="e.g. Electronic, Jazz, Rock"
									/>
								</div>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label htmlFor="album">Album</Label>
									<Input
										id="album"
										value={formData.album}
										onChange={(e) => setFormData(prev => ({ ...prev, album: e.target.value }))}
										placeholder="Album or EP name"
									/>
								</div>

								<div>
									<Label htmlFor="year">Release Year</Label>
									<Input
										id="year"
										type="number"
										min="1900"
										max={new Date().getFullYear()}
										value={formData.year}
										onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
										placeholder="2024"
									/>
								</div>
							</div>

							{formData.duration > 0 && (
								<div className="text-sm text-black">
									⏱️ Duration: {Math.floor(formData.duration / 60)}:{(formData.duration % 60).toString().padStart(2, '0')}
								</div>
							)}
						</div>

						{/* Collection */}
						<div>
							<Label htmlFor="collection">Collection</Label>
							<Input
								id="collection"
								value={formData.collection}
								onChange={(e) => setFormData(prev => ({ ...prev, collection: e.target.value }))}
								placeholder="Add to existing music collection or leave blank"
							/>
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
								<AddressInput
									label="Royalty Recipient"
									value={formData.royaltyRecipient}
									onChange={(value) => setFormData(prev => ({ ...prev, royaltyRecipient: value }))}
									placeholder="0x..."
								/>
								<p className="text-sm text-gray-600 mt-1">
									Address that will receive royalty payments
								</p>
							</div>
						</div>
					</div>
				</div>

				{/* Submit Button and Progress */}
				<div className="space-y-4 pt-6 border-t">
					{/* Progress indicator */}
					{mintingProgress.step !== 'idle' && (
						<div className={`p-4 rounded-lg ${mintingProgress.step === 'success' ? 'bg-green-50 border border-green-200' :
								mintingProgress.step === 'error' ? 'bg-red-50 border border-red-200' :
									'bg-blue-50 border border-blue-200'
							}`}>
							<div className="flex items-start space-x-3">
								{mintingProgress.step === 'success' && <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />}
								{mintingProgress.step === 'error' && <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />}
								{!['success', 'error', 'idle'].includes(mintingProgress.step) && (
									<div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mt-0.5" />
								)}
								<div className="flex-1">
									<p className={`font-medium ${mintingProgress.step === 'success' ? 'text-green-900' :
											mintingProgress.step === 'error' ? 'text-red-900' :
												'text-blue-900'
										}`}>
										{mintingProgress.message}
									</p>
									{mintingProgress.transactionHash && (
										<a
											href={`https://moonbase.moonscan.io/tx/${mintingProgress.transactionHash}`}
											target="_blank"
											rel="noopener noreferrer"
											className="text-sm text-blue-600 hover:underline mt-1 block"
										>
											View on Moonscan →
										</a>
									)}
									{mintingProgress.tokenId && (
										<p className="text-sm text-green-700 mt-1">
											Token ID: #{mintingProgress.tokenId}
										</p>
									)}
									{mintingProgress.metadataUrl && (
										<a
											href={mintingProgress.metadataUrl}
											target="_blank"
											rel="noopener noreferrer"
											className="text-sm text-blue-600 hover:underline mt-1 block"
										>
											View Metadata on IPFS →
										</a>
									)}
								</div>
							</div>
						</div>
					)}

					{/* Wallet connection warning */}
					{!isConnected && (
						<div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
							<p className="text-sm text-yellow-800">
								⚠️ Please connect your MetaMask wallet to mint NFTs
							</p>
						</div>
					)}

					<div className="flex justify-end">
						<Button
							type="submit"
							size="lg"
							disabled={isUploading || !formData.audioFile || !formData.name || !isConnected}
							className="px-8"
						>
							{isUploading ? "Creating NFT..." : "Create NFT"}
						</Button>
					</div>
				</div>
			</form>
		</div>
	);
}