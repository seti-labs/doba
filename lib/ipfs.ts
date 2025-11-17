// IPFS integration utilities for NFT metadata and asset storage
// Supports both Pinata and Web3.Storage providers

export interface NFTMetadata {
	name: string;
	description: string;
	image?: string; // Cover art thumbnail (optional)
	audio: string; // Primary audio file URL
	attributes?: Array<{
		trait_type: string;
		value: string | number;
	}>;
	external_url?: string;
	animation_url?: string;
	// Audio-specific metadata
	duration?: number; // Duration in seconds
	genre?: string;
	artist?: string;
	album?: string;
	year?: number;
	bitrate?: string;
	sample_rate?: number;
}

export interface IPFSUploadResult {
	hash: string;
	url: string;
	gateway: string;
}

export class IPFSService {
	private provider: 'pinata' | 'web3storage';
	private apiKey: string;
	private apiSecret?: string;

	constructor(provider: 'pinata' | 'web3storage', apiKey: string, apiSecret?: string) {
		this.provider = provider;
		this.apiKey = apiKey;
		this.apiSecret = apiSecret;
	}

	/**
	 * Upload file to IPFS
	 */
	async uploadFile(file: File, name?: string): Promise<IPFSUploadResult> {
		try {
			switch (this.provider) {
				case 'pinata':
					return await this.uploadToPinata(file, name);
				case 'web3storage':
					return await this.uploadToWeb3Storage(file, name);
				default:
					throw new Error(`Unsupported IPFS provider: ${this.provider}`);
			}
		} catch (error) {
			console.error('IPFS upload failed:', error);
			throw new Error('Failed to upload file to IPFS');
		}
	}

	/**
	 * Upload JSON metadata to IPFS
	 */
	async uploadMetadata(metadata: NFTMetadata): Promise<IPFSUploadResult> {
		const metadataBlob = new Blob([JSON.stringify(metadata, null, 2)], {
			type: 'application/json'
		});
		const metadataFile = new File([metadataBlob], 'metadata.json', {
			type: 'application/json'
		});

		return await this.uploadFile(metadataFile, 'NFT Metadata');
	}

	/**
	 * Upload to Pinata using modern SDK
	 */
	private async uploadToPinata(file: File, name?: string): Promise<IPFSUploadResult> {
		if (!this.apiSecret) {
			throw new Error('Pinata API secret is required');
		}

		// Using fetch API for compatibility (modern Pinata SDK uses fetch internally)
		const formData = new FormData();
		formData.append('file', file);

		if (name) {
			formData.append('pinataMetadata', JSON.stringify({
				name: name,
				keyvalues: {
					uploadedAt: new Date().toISOString(),
					originalName: file.name
				}
			}));
		}

		formData.append('pinataOptions', JSON.stringify({
			cidVersion: 1 // Using CIDv1 for better compatibility
		}));

		const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
			method: 'POST',
			headers: {
				'pinata_api_key': this.apiKey,
				'pinata_secret_api_key': this.apiSecret,
			},
			body: formData
		});

		if (!response.ok) {
			const errorText = await response.text();
			throw new Error(`Pinata upload failed: ${errorText}`);
		}

		const result = await response.json();

		return {
			hash: result.IpfsHash,
			url: `ipfs://${result.IpfsHash}`,
			gateway: `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`
		};
	}

	/**
	 * Upload to Web3.Storage
	 */
	private async uploadToWeb3Storage(file: File, name?: string): Promise<IPFSUploadResult> {
		// Note: web3.storage is deprecated, but keeping for reference
		// In a real implementation, use @web3-storage/w3up-client instead

		const formData = new FormData();
		formData.append('file', file);

		const response = await fetch('https://api.web3.storage/upload', {
			method: 'POST',
			headers: {
				'Authorization': `Bearer ${this.apiKey}`,
			},
			body: formData
		});

		if (!response.ok) {
			const errorText = await response.text();
			throw new Error(`Web3.Storage upload failed: ${errorText}`);
		}

		const result = await response.json();

		return {
			hash: result.cid,
			url: `ipfs://${result.cid}`,
			gateway: `https://${result.cid}.ipfs.w3s.link`
		};
	}

	/**
	 * Create complete NFT metadata with uploaded audio file and optional cover art
	 */
	async createAudioNFTWithMetadata(
		audioFile: File,
		metadata: Omit<NFTMetadata, 'audio'>,
		coverArt?: File
	): Promise<{ audioResult: IPFSUploadResult; metadataResult: IPFSUploadResult; coverArtResult?: IPFSUploadResult }> {
		// First upload the audio file
		const audioResult = await this.uploadFile(audioFile, `${metadata.name} - Audio`);

		let coverArtResult: IPFSUploadResult | undefined;

		// Upload cover art if provided
		if (coverArt) {
			coverArtResult = await this.uploadFile(coverArt, `${metadata.name} - Cover Art`);
		}

		// Create full metadata with audio URL and optional cover art
		const fullMetadata: NFTMetadata = {
			...metadata,
			audio: audioResult.url,
			image: coverArtResult?.url // Optional cover art
		};

		const metadataResult = await this.uploadMetadata(fullMetadata);

		return { audioResult, metadataResult, coverArtResult };
	}
}

/**
 * Factory function to create IPFS service instance based on environment
 */
export function createIPFSService(): IPFSService {
	const provider = (process.env.NEXT_PUBLIC_IPFS_PROVIDER as 'pinata' | 'web3storage') || 'pinata';

	switch (provider) {
		case 'pinata':
			const pinataApiKey = process.env.NEXT_PUBLIC_PINATA_API_KEY;
			const pinataApiSecret = process.env.NEXT_PUBLIC_PINATA_API_SECRET;

			if (!pinataApiKey || !pinataApiSecret) {
				throw new Error('Pinata API credentials not configured');
			}

			return new IPFSService('pinata', pinataApiKey, pinataApiSecret);

		case 'web3storage':
			const web3StorageToken = process.env.NEXT_PUBLIC_WEB3_STORAGE_TOKEN;

			if (!web3StorageToken) {
				throw new Error('Web3.Storage token not configured');
			}

			return new IPFSService('web3storage', web3StorageToken);

		default:
			throw new Error(`Unsupported IPFS provider: ${provider}`);
	}
}

/**
 * Utility function to resolve IPFS URLs to HTTP gateway URLs
 */
export function resolveIPFSUrl(ipfsUrl: string, gatewayUrl = 'https://ipfs.io/ipfs/'): string {
	if (ipfsUrl.startsWith('ipfs://')) {
		const hash = ipfsUrl.replace('ipfs://', '');
		return `${gatewayUrl}${hash}`;
	}

	if (ipfsUrl.startsWith('https://')) {
		return ipfsUrl;
	}

	// Assume it's just a hash
	return `${gatewayUrl}${ipfsUrl}`;
}

/**
 * Validate file before IPFS upload
 */
export function validateFileForUpload(file: File): { valid: boolean; error?: string } {
	const maxSize = 50 * 1024 * 1024; // 50MB for audio files
	const allowedAudioTypes = [
		'audio/mpeg',     // .mp3
		'audio/mp3',      // .mp3 (alternative MIME type)
		'audio/wav',      // .wav
		'audio/wave',     // .wav (alternative MIME type)
		'audio/x-wav',    // .wav (alternative MIME type)
		'audio/flac',     // .flac
		'audio/x-flac',   // .flac (alternative MIME type)
		'audio/aac',      // .aac
		'audio/mp4',      // .m4a, .aac
		'audio/ogg',      // .ogg
		'audio/webm',     // .webm
		'audio/x-m4a',    // .m4a
		'application/json' // For metadata files
	];

	if (file.size > maxSize) {
		return { valid: false, error: 'Audio file size must be less than 50MB' };
	}

	if (!allowedAudioTypes.includes(file.type)) {
		return { valid: false, error: 'Only audio files are supported (MP3, WAV, FLAC, AAC, OGG, M4A)' };
	}

	return { valid: true };
}

/**
 * Generate NFT metadata template
 */
export function createNFTMetadataTemplate(
	name: string,
	description: string,
	attributes: Array<{ trait_type: string; value: string | number }> = []
): Omit<NFTMetadata, 'audio' | 'image'> {
	return {
		name: name.trim(),
		description: description.trim(),
		attributes,
		external_url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://doba.app'}/nft/${encodeURIComponent(name)}`,
	};
}

/**
 * Validate cover art image file
 */
export function validateCoverArt(file: File): { valid: boolean; error?: string } {
	const maxSize = 10 * 1024 * 1024; // 10MB for images
	const allowedImageTypes = [
		'image/jpeg',
		'image/jpg',
		'image/png',
		'image/gif',
		'image/webp'
	];

	if (file.size > maxSize) {
		return { valid: false, error: 'Cover art must be less than 10MB' };
	}

	if (!allowedImageTypes.includes(file.type)) {
		return { valid: false, error: 'Cover art must be JPEG, PNG, GIF, or WebP' };
	}

	return { valid: true };
}