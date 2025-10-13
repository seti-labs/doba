// Lazy-loaded IPFS service to avoid heavy imports on initial page load

export async function getLazyIPFSService() {
	const { IPFSService } = await import('./ipfs');
	return IPFSService;
}

export async function createIPFSService() {
	const IPFSServiceClass = await getLazyIPFSService();

	const provider = process.env.NEXT_PUBLIC_IPFS_PROVIDER as 'pinata' | 'web3storage' || 'pinata';
	const apiKey = process.env.NEXT_PUBLIC_PINATA_API_KEY || 'demo_key';
	const apiSecret = process.env.NEXT_PUBLIC_PINATA_API_SECRET || 'demo_secret';

	return new IPFSServiceClass(provider, apiKey, apiSecret);
}