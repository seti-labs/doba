# 🎵 MintMusic NFT - Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Get Pinata API Keys (2 min)
```
1. Go to: https://app.pinata.cloud/
2. Sign up (free)
3. Go to: https://app.pinata.cloud/keys
4. Click "New Key"
5. Enable: pinFileToIPFS + pinJSONToIPFS
6. Copy API Key & Secret
```

### 2. Configure Environment (1 min)
```bash
# Copy template
cp .env.local.example .env.local

# Edit .env.local with your Pinata keys
NEXT_PUBLIC_IPFS_PROVIDER=pinata
NEXT_PUBLIC_PINATA_API_KEY=your_key_here
NEXT_PUBLIC_PINATA_API_SECRET=your_secret_here
```

### 3. Install & Run (2 min)
```bash
npm install
npm run dev
```

Open: http://localhost:3001

## 🦊 MetaMask Setup

### Add Moonbase Alpha Network
```
Network Name: Moonbase Alpha
RPC URL: https://rpc.api.moonbase.moonbeam.network
Chain ID: 1287
Symbol: DEV
Explorer: https://moonbase.moonscan.io
```

### Get Test Tokens
1. Go to: https://faucet.moonbeam.network/
2. Connect wallet
3. Request DEV tokens
4. Wait 30 seconds

## 🎤 Mint Your First NFT

### Step-by-Step
1. **Connect Wallet** (top right)
2. **Go to Create** (/create)
3. **Upload Audio** (MP3, WAV, FLAC - max 50MB)
4. **Upload Cover** (optional - JPEG, PNG - max 10MB)
5. **Fill Metadata:**
   - Name (required)
   - Artist (required)
   - Description
   - Genre, Album, Year
6. **Add Attributes** (optional - custom traits)
7. **Set Royalty** (default 2.5%)
8. **Click "Create NFT"**
9. **Approve in MetaMask**
10. **Wait for confirmation** (~15 seconds)
11. **Done!** 🎉

## 📋 Minting Progress

Watch for these steps:
```
⏳ Uploading audio to IPFS...
⏳ Uploading cover art to IPFS...
⏳ Creating metadata...
⏳ Minting NFT on Moonbase Alpha...
✅ NFT minted successfully!
```

After success:
- 🔗 View on Moonscan (transaction link)
- 🆔 Token ID (your NFT number)
- 📦 IPFS Metadata (permanent storage link)

## 🔍 Verify Your NFT

### On Moonscan
```
https://moonbase.moonscan.io/tx/YOUR_TX_HASH
```

### On IPFS
```
https://gateway.pinata.cloud/ipfs/YOUR_IPFS_HASH
```

### In MetaMask
1. Open MetaMask
2. Go to "NFTs" tab
3. Click "Import NFT"
4. Enter:
   - Address: `0x5C1244373Dc747f6B23B956212c796673A0Aa77f`
   - Token ID: (from success message)

## 🎼 Supported Audio Formats

| Format | Max Size | Recommended |
|--------|----------|-------------|
| MP3 | 50 MB | ✅ 320 kbps |
| WAV | 50 MB | High quality |
| FLAC | 50 MB | Lossless |
| AAC | 50 MB | Good quality |
| OGG | 50 MB | Alternative |
| M4A | 50 MB | Apple format |

## 🖼️ Cover Art Specs

| Format | Max Size | Recommended |
|--------|----------|-------------|
| JPEG | 10 MB | ✅ 1500x1500 |
| PNG | 10 MB | ✅ 1500x1500 |
| GIF | 10 MB | Animated ok |
| WebP | 10 MB | Modern format |

## 🆘 Quick Troubleshooting

### "Please connect your wallet"
→ Click "Connect Wallet" button

### "Pinata API credentials not configured"
→ Add keys to `.env.local`

### "Insufficient funds"
→ Get DEV tokens from faucet

### "User rejected transaction"
→ Try again, approve in MetaMask

### "File too large"
→ Compress audio to < 50 MB

### "Invalid audio format"
→ Use MP3, WAV, FLAC, AAC, OGG, or M4A

### IPFS not loading
→ Wait 1-2 minutes, try different gateway

## 💰 Costs

### Testnet (Current)
- **Minting**: ~0.001 DEV (FREE via faucet)
- **IPFS Storage**: FREE (Pinata free tier: 1 GB)

### Mainnet (Future)
- **Minting**: ~$0.10-0.50 in GLMR
- **IPFS Storage**: FREE (Pinata free tier) or $0.15/GB

## 📚 Documentation

- **Full Setup**: [IPFS_SETUP_GUIDE.md](./IPFS_SETUP_GUIDE.md)
- **Complete Summary**: [NFT_MINTING_SUMMARY.md](./NFT_MINTING_SUMMARY.md)
- **Project README**: [README.md](./README.md)

## 🔗 Important Links

- **Contract**: https://moonbase.moonscan.io/address/0x5C1244373Dc747f6B23B956212c796673A0Aa77f
- **Faucet**: https://faucet.moonbeam.network/
- **Pinata**: https://app.pinata.cloud/
- **MetaMask**: https://metamask.io/

## 🎯 Best Practices

### Audio Quality
- Use 192-320 kbps MP3 for best size/quality
- Test playback before minting
- Keep files under 20 MB when possible

### Metadata
- Use descriptive names
- Fill all fields for better discoverability
- Add relevant attributes
- Include artist name

### Cover Art
- Use square images (1:1 ratio)
- 1500x1500 recommended
- High contrast for small displays
- Keep file size reasonable

### Royalties
- Default 2.5% is fair
- Max 50% allowed
- Set your own wallet as recipient
- Or set a different address for splits

## ⚠️ Important Notes

1. **Test First**: Mint a test NFT before valuable content
2. **Backup**: Save your audio files offline
3. **Gas Fees**: Keep some DEV in wallet for transactions
4. **IPFS**: Files are permanent - verify before minting
5. **Metadata**: Cannot be changed after minting

## 🚀 Next Steps

After minting:
1. ✅ View your NFT on profile page
2. ✅ Share the Moonscan link
3. ✅ List on marketplace (coming soon)
4. ✅ Transfer to another wallet
5. ✅ Earn royalties on resales

---

**Need Help?** Check the full guides or open an issue on GitHub.

**Happy Minting! 🎵✨**
