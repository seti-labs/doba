# IPFS Setup Guide for MintMusic NFTs

This guide explains how to configure IPFS storage for your music NFTs on the Moonbase Alpha testnet.

## Overview

MintMusic NFTs store their metadata and audio files on IPFS (InterPlanetary File System), a decentralized storage network. This ensures your music remains accessible even if the original server goes down.

## IPFS Provider Options

### Option 1: Pinata (Recommended)

Pinata is a popular IPFS pinning service with a generous free tier.

#### Steps to Configure Pinata:

1. **Create a Pinata Account**
   - Go to https://app.pinata.cloud/
   - Sign up for a free account
   - Verify your email

2. **Generate API Keys**
   - Navigate to https://app.pinata.cloud/keys
   - Click "New Key"
   - Select the following permissions:
     - ✅ `pinFileToIPFS`
     - ✅ `pinJSONToIPFS`
   - Give it a name like "MintMusic NFT Minter"
   - Click "Create Key"
   - **IMPORTANT**: Copy both the API Key and API Secret immediately (you won't see the secret again)

3. **Configure Environment Variables**
   ```bash
   # Copy the example file
   cp .env.local.example .env.local
   
   # Edit .env.local and add your Pinata credentials
   NEXT_PUBLIC_IPFS_PROVIDER=pinata
   NEXT_PUBLIC_PINATA_API_KEY=your_api_key_here
   NEXT_PUBLIC_PINATA_API_SECRET=your_api_secret_here
   ```

4. **Pinata Free Tier Limits**
   - 1 GB total storage
   - Unlimited requests
   - Perfect for testing and small projects

### Option 2: Web3.Storage (Alternative)

Web3.Storage is another decentralized storage service, though it's being deprecated in favor of their new w3up client.

#### Steps to Configure Web3.Storage:

1. **Create an Account**
   - Go to https://web3.storage/
   - Sign up with your email
   - Verify your email

2. **Generate API Token**
   - Navigate to https://web3.storage/tokens/
   - Click "Create API Token"
   - Give it a name and click "Create"
   - Copy the token

3. **Configure Environment Variables**
   ```bash
   # Edit .env.local
   NEXT_PUBLIC_IPFS_PROVIDER=web3storage
   NEXT_PUBLIC_WEB3_STORAGE_TOKEN=your_token_here
   ```

## Environment Variables Reference

```bash
# IPFS Configuration (Pinata)
NEXT_PUBLIC_IPFS_PROVIDER=pinata
NEXT_PUBLIC_PINATA_API_KEY=your_pinata_api_key
NEXT_PUBLIC_PINATA_API_SECRET=your_pinata_secret

# Smart Contract Address (MintMusic on Moonbase Alpha)
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=0x5C1244373Dc747f6B23B956212c796673A0Aa77f

# Network Configuration
NEXT_PUBLIC_CHAIN_ID=1287
NEXT_PUBLIC_RPC_URL=https://rpc.api.moonbase.moonbeam.network

# Application URL (for external_url in metadata)
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

## How It Works

### Minting Flow

1. **Audio Upload to IPFS**
   - User selects an audio file (MP3, WAV, FLAC, etc.)
   - File is uploaded to IPFS via Pinata/Web3.Storage
   - Returns IPFS hash (e.g., `QmXxx...`)
   - IPFS URL format: `ipfs://QmXxx...`

2. **Cover Art Upload (Optional)**
   - User selects a cover art image
   - Image is uploaded to IPFS
   - Returns IPFS hash for the cover

3. **Metadata Creation**
   - Metadata JSON is created with:
     - NFT name, description
     - Audio IPFS URL
     - Cover art IPFS URL (if provided)
     - Custom attributes (genre, artist, album, year, etc.)
     - Duration, bitrate (extracted from audio)
   - Metadata is uploaded to IPFS
   - Returns metadata IPFS hash

4. **On-Chain Minting**
   - Smart contract `mint()` function is called
   - Metadata IPFS URL is stored on-chain
   - NFT is minted to the user's wallet
   - Returns transaction hash and token ID

### Metadata Structure

The NFT metadata follows the ERC-721 metadata standard with audio-specific extensions:

```json
{
  "name": "My Music Track",
  "description": "An amazing song",
  "audio": "ipfs://QmAudioHash...",
  "image": "ipfs://QmCoverHash...",
  "attributes": [
    {
      "trait_type": "Genre",
      "value": "Electronic"
    },
    {
      "trait_type": "Artist",
      "value": "Digital Composer"
    },
    {
      "trait_type": "Duration",
      "value": "3:42"
    }
  ],
  "duration": 222,
  "genre": "Electronic",
  "artist": "Digital Composer",
  "external_url": "https://yourapp.com/nft/my-music-track"
}
```

## File Size Limits

### Audio Files
- **Max size**: 50 MB
- **Supported formats**: MP3, WAV, FLAC, AAC, OGG, M4A
- **Recommended**: MP3 at 320kbps for best quality/size ratio

### Cover Art
- **Max size**: 10 MB
- **Supported formats**: JPEG, PNG, GIF, WebP
- **Recommended**: 1500x1500 PNG for high quality

## Accessing Uploaded Files

### IPFS Gateways

Once uploaded, your files are accessible via multiple gateways:

1. **Pinata Gateway** (if using Pinata)
   ```
   https://gateway.pinata.cloud/ipfs/QmHash...
   ```

2. **Public IPFS Gateway**
   ```
   https://ipfs.io/ipfs/QmHash...
   ```

3. **Cloudflare IPFS Gateway**
   ```
   https://cloudflare-ipfs.com/ipfs/QmHash...
   ```

### Custom Gateway Configuration

You can configure a custom gateway in the IPFS utility functions:

```typescript
import { resolveIPFSUrl } from '@/lib/ipfs';

// Use default (ipfs.io)
const url = resolveIPFSUrl('ipfs://QmHash...');

// Use custom gateway
const customUrl = resolveIPFSUrl('ipfs://QmHash...', 'https://gateway.pinata.cloud/ipfs/');
```

## Testing the Integration

### 1. Check Environment Variables

```bash
# Verify your .env.local is set up
cat .env.local

# Should show your Pinata keys (not in git)
```

### 2. Test IPFS Upload

Try minting a test NFT:

1. Start the dev server: `npm run dev`
2. Connect your MetaMask wallet
3. Go to `/create` page
4. Upload a small audio file (< 5 MB for testing)
5. Fill in the metadata
6. Click "Create NFT"
7. Monitor the progress:
   - ✅ "Uploading audio to IPFS..."
   - ✅ "Uploading cover art to IPFS..." (if provided)
   - ✅ "Creating metadata..."
   - ✅ "Minting NFT on Moonbase Alpha..."
   - ✅ "NFT minted successfully!"

### 3. Verify on Pinata Dashboard

1. Go to https://app.pinata.cloud/pinmanager
2. You should see your uploaded files:
   - Audio file (MP3, WAV, etc.)
   - Cover art (if uploaded)
   - metadata.json
3. Click on any file to view it via the Pinata gateway

### 4. Verify On-Chain

1. Get the transaction hash from the success message
2. View on Moonscan: `https://moonbase.moonscan.io/tx/0xYourTxHash`
3. Verify the NFT was minted
4. Check the token ID

## Troubleshooting

### "Pinata API credentials not configured"

**Solution**: Ensure you have created `.env.local` with your Pinata keys:

```bash
cp .env.local.example .env.local
# Edit .env.local with your actual keys
```

### "Upload failed: 401 Unauthorized"

**Solution**: Your Pinata API keys are incorrect. Double-check:
- API Key is correct
- API Secret is correct
- Keys have the required permissions

### "Audio file size must be less than 50MB"

**Solution**: Compress your audio file:
- Use MP3 format at 128-320 kbps
- Use online tools like https://cloudconvert.com/
- Or use FFmpeg: `ffmpeg -i input.wav -b:a 192k output.mp3`

### "Failed to upload to IPFS"

**Common causes**:
1. **Network issues**: Check your internet connection
2. **API rate limits**: Wait a moment and try again
3. **File format issues**: Ensure your file is a valid audio file
4. **CORS issues**: Make sure you're running on localhost or a configured domain

### Files not accessible via IPFS gateway

**Solution**: IPFS propagation can take time:
1. Try different gateways (ipfs.io, cloudflare-ipfs.com)
2. Wait 1-2 minutes for the file to propagate
3. Use Pinata's dedicated gateway for faster access

## Production Considerations

### 1. Secure Your API Keys

**NEVER** commit your `.env.local` file to git:

```bash
# Already in .gitignore
.env*.local
```

For production deployment, use environment variables in your hosting platform:
- Vercel: Project Settings → Environment Variables
- Netlify: Site Settings → Environment Variables
- Heroku: Settings → Config Vars

### 2. Implement Backend API

For better security, move IPFS uploads to a backend API:

```typescript
// Example: /app/api/upload/route.ts
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  // Validate user authentication
  // Upload to IPFS using server-side keys
  // Return IPFS hash to client
}
```

This keeps your API keys server-side only.

### 3. Add Upload Progress Tracking

Implement chunked uploads for large files:

```typescript
const uploadWithProgress = async (file: File, onProgress: (percent: number) => void) => {
  // Implementation with progress tracking
};
```

### 4. Implement Retry Logic

Add automatic retries for failed uploads:

```typescript
const uploadWithRetry = async (file: File, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await ipfsService.uploadFile(file);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
};
```

### 5. Monitor IPFS Costs

Track your Pinata usage:
- Dashboard: https://app.pinata.cloud/
- Monitor storage: Current usage vs. 1 GB limit
- Upgrade plan if needed: https://www.pinata.cloud/pricing

## Alternative: Self-Hosted IPFS Node

For advanced users, you can run your own IPFS node:

```bash
# Install IPFS
wget https://dist.ipfs.io/go-ipfs/latest/go-ipfs_latest_linux-amd64.tar.gz
tar -xvzf go-ipfs_latest_linux-amd64.tar.gz
cd go-ipfs
sudo bash install.sh

# Initialize and start
ipfs init
ipfs daemon

# Configure your app to use local node
# http://localhost:5001
```

## Resources

- Pinata Documentation: https://docs.pinata.cloud/
- IPFS Documentation: https://docs.ipfs.tech/
- Moonbase Alpha Faucet: https://faucet.moonbeam.network/
- Moonscan Explorer: https://moonbase.moonscan.io/

## Support

If you encounter issues:
1. Check the browser console for detailed error messages
2. Verify your Pinata dashboard shows upload activity
3. Test with a small file first (< 1 MB)
4. Check that MetaMask is connected to Moonbase Alpha (Chain ID: 1287)
