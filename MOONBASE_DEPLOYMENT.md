# MintMusic Smart Contract - Moonbase Alpha Deployment

## Overview

**Contract Name**: MintMusic  
**Network**: Moonbase Alpha (Moonbeam Testnet)  
**Chain ID**: 1287  
**Contract Address**: [0x5C1244373Dc747f6B23B956212c796673A0Aa77f](https://moonbase.moonscan.io/address/0x5C1244373Dc747f6B23B956212c796673A0Aa77f)  
**Deployment Date**: November 17, 2025  
**Standard**: ERC-721 with EIP-2981 Royalties  

---

## Network Architecture

### Moonbeam Ecosystem

Moonbeam is an **EVM-compatible Polkadot parachain**, providing:
- Full Ethereum compatibility (Solidity, ethers.js, Web3.js)
- Polkadot's security and cross-chain capabilities
- Native support for ERC-20, ERC-721, and other Ethereum standards
- Substrate framework with custom pallets

### Why Moonbase Alpha?

**Moonbase Alpha** is Moonbeam's testnet, ideal for:
- Smart contract testing and development
- Free DEV tokens from faucet
- Full EVM compatibility testing
- Moonscan block explorer support
- No mainnet gas costs during development

**Key Difference**: This is **NOT** Polkadot Asset Hub or a native Polkadot chain. It's an EVM environment running as a Polkadot parachain, using Ethereum-compatible smart contracts instead of ink! contracts.

---

## Network Configuration

### Moonbase Alpha Details

```
Network Name: Moonbase Alpha
RPC URL: https://rpc.api.moonbase.moonbeam.network
WebSocket: wss://wss.api.moonbase.moonbeam.network
Chain ID: 1287
Currency Symbol: DEV
Block Explorer: https://moonbase.moonscan.io
Faucet: https://faucet.moonbeam.network
```

### Adding to MetaMask

1. Open MetaMask
2. Click Network dropdown → Add Network
3. Enter the details above
4. Save and switch to Moonbase Alpha

---

## Contract Specifications

### MintMusic Contract Features

**Standard Compliance**:
- ERC-721: Non-fungible token standard
- EIP-2981: NFT Royalty Standard
- OpenZeppelin v5.0: Battle-tested implementations

**Key Features**:
1. **Multiple Editions**: Mint multiple copies of a single track (configurable cap)
2. **On-Chain Metadata**: Base64-encoded JSON stored on-chain
3. **Royalty System**: 7% default royalty on secondary sales (EIP-2981)
4. **Artist Control**: Only artist can mint and configure contract
5. **Batch Minting**: Gas-optimized batch operations
6. **Supply Management**: Adjustable supply cap (default: 10,000)

**Contract Architecture**:
```solidity
MintMusic
├── ERC721 (Token Standard)
├── ERC2981 (Royalty Standard)
├── Ownable (Access Control)
└── Custom Functions
    ├── mint(address to)
    ├── mintBatch(address to, uint256 quantity)
    ├── setRoyaltyInfo(address recipient, uint96 feeNumerator)
    ├── setSupplyCap(uint256 newCap)
    ├── updateMetadata(...)
    └── transferArtist(address newArtist)
```

---

## Deployment Details

### Environment Setup

**Required Variables** (`.env`):
```bash
# Network Configuration
NEXT_PUBLIC_NETWORK=moonbase
NEXT_PUBLIC_RPC_ENDPOINT=wss://wss.api.moonbase.moonbeam.network

# IPFS Configuration
NEXT_PUBLIC_IPFS_PROVIDER=pinata
NEXT_PUBLIC_PINATA_API_KEY=your_pinata_api_key
NEXT_PUBLIC_PINATA_API_SECRET=your_pinata_api_secret
NEXT_PUBLIC_PINATA_GATEWAY=https://gateway.pinata.cloud/ipfs/

# Deployment
PRIVATE_KEY=your_wallet_private_key_without_0x

# Deployed Contract
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=0x5C1244373Dc747f6B23B956212c796673A0Aa77f
```

### Deployment Process

**Step 1: Prepare Environment**
```bash
# Install dependencies
npm install

# Compile contract
npx hardhat compile
```

**Step 2: Deploy Contract**
```bash
# Deploy to Moonbase Alpha
node scripts/deploy-simple.js

# Expected output:
# 🚀 Deploying MintMusic contract to Moonbase Alpha...
# 📍 Deploying from: 0xa5EF5D72eA368E8c76E9bC96Bf97a77d66cD0f7b
# 💰 Balance: 1.1 DEV
# ✅ Contract deployed at: 0x5C1244373Dc747f6B23B956212c796673A0Aa77f
```

**Step 3: Configure Contract**
```bash
# Set 7% royalty
node scripts/interact.js setRoyalty

# Mint first token
node scripts/interact.js mint

# View contract info
node scripts/interact.js info
```

### Deployment Transaction

**Transaction Hash**: `0x...` (check Moonscan)  
**Gas Used**: ~3,500,000 gas  
**Gas Price**: ~1 Gwei  
**Cost**: ~0.0035 DEV  

---

## Contract Interaction

### CLI Commands

```bash
# View contract information
node scripts/interact.js info
# Output: Address, artist, supply cap, minted count, metadata

# Set royalty (artist only)
node scripts/interact.js setRoyalty [recipient] [percentage]
# Example: node scripts/interact.js setRoyalty 0x... 7

# Mint single NFT (artist only)
node scripts/interact.js mint [toAddress]
# Example: node scripts/interact.js mint 0x...

# Batch mint (gas efficient, artist only)
node scripts/interact.js mintBatch [toAddress] [quantity]
# Example: node scripts/interact.js mintBatch 0x... 10

# Update supply cap (artist only)
node scripts/interact.js setSupplyCap <newCap>
# Example: node scripts/interact.js setSupplyCap 1000

# View token metadata
node scripts/interact.js getTokenURI <tokenId>
# Example: node scripts/interact.js getTokenURI 1

# Transfer artist role (irreversible, artist only)
node scripts/interact.js transferArtist <newArtistAddress>
# Example: node scripts/interact.js transferArtist 0x...
```

### Using Ethers.js

```typescript
import { ethers } from 'ethers';
import MintMusicABI from './artifacts/contracts/MintMusic.sol/MintMusic.json';

// Connect to Moonbase Alpha
const provider = new ethers.JsonRpcProvider(
  'https://rpc.api.moonbase.moonbeam.network'
);

// Connect wallet
const signer = new ethers.Wallet(privateKey, provider);

// Contract instance
const contract = new ethers.Contract(
  '0x5C1244373Dc747f6B23B956212c796673A0Aa77f',
  MintMusicABI.abi,
  signer
);

// Mint NFT
const tx = await contract.mint(recipientAddress);
await tx.wait();

// Set 7% royalty (700 basis points)
const royaltyTx = await contract.setRoyaltyInfo(royaltyRecipient, 700);
await royaltyTx.wait();

// Get token URI
const tokenURI = await contract.tokenURI(1);
console.log(tokenURI); // data:application/json;base64,...
```

### Using Remix IDE

1. Go to [Remix IDE](https://remix.ethereum.org)
2. Load MintMusic.sol
3. Compile with Solidity 0.8.20
4. Deploy & Run Transactions tab
5. Environment: "Injected Provider - MetaMask"
6. At Address: `0x5C1244373Dc747f6B23B956212c796673A0Aa77f`
7. Interact with functions

---

## Contract State

### Current Configuration

**Deployed Contract**:
- Artist: `0xa5EF5D72eA368E8c76E9bC96Bf97a77d66cD0f7b`
- Supply Cap: `10,000`
- Total Minted: `1` (as of deployment)
- Royalty: `7%` (700 basis points)
- Royalty Recipient: Artist address

**Track Metadata**:
```json
{
  "trackName": "My First Track",
  "artistName": "Your Artist Name",
  "audioURI": "ipfs://QmYourAudioHash",
  "coverArtURI": "ipfs://QmYourCoverHash",
  "description": "An amazing music NFT",
  "genre": "Electronic",
  "releaseYear": 2025,
  "albumName": "Debut Album"
}
```

**Note**: Update IPFS URIs with real audio/cover files pinned to Pinata.

---

## Architecture Comparison

### Moonbase Alpha vs Polkadot Asset Hub

| Feature | Moonbase Alpha | Polkadot Asset Hub |
|---------|----------------|-------------------|
| **VM** | EVM (Ethereum) | Substrate/WASM |
| **Language** | Solidity | ink! (Rust) |
| **Standards** | ERC-20/721/1155 | PSP22/34/1155 |
| **Tools** | Hardhat, Remix, ethers.js | cargo-contract, polkadot.js |
| **Wallets** | MetaMask, Ethereum wallets | Polkadot.js, Talisman |
| **RPC** | HTTP/WebSocket (Ethereum-style) | WebSocket (Substrate) |
| **Gas** | DEV (testnet) / GLMR (mainnet) | DOT |
| **Explorer** | Moonscan | Polkaholic, Subscan |

**Why This Matters**: 
- Your contract is **Ethereum-compatible**, not native Polkadot
- Uses **Solidity**, not ink! smart contracts
- Works with **MetaMask**, not Polkadot.js extension
- Follows **ERC standards**, not PSP standards

---

## Next Steps

### Immediate Actions

1. **Upload Real Audio Files**:
   ```bash
   # Upload to Pinata via web UI or API
   # Get IPFS CID (e.g., QmXxx...)
   # Format as: ipfs://QmXxx...
   ```

2. **Update Contract Metadata** (Optional - can redeploy):
   ```bash
   # If keeping current deployment, metadata is immutable
   # For new metadata, redeploy contract with updated constructor params
   ```

3. **Verify Contract on Moonscan**:
   ```bash
   # Visit: https://moonbase.moonscan.io/verifyContract
   # Or use Hardhat:
   npx hardhat verify --network moonbase \
     0x5C1244373Dc747f6B23B956212c796673A0Aa77f \
     "My First Track" "Your Artist Name" \
     "ipfs://QmYourAudioHash" "ipfs://QmYourCoverHash" \
     "An amazing music NFT" "Electronic" 2025 "Debut Album"
   ```

### Frontend Integration

1. **Connect Wallet**:
   - Install ethers.js and MetaMask SDK
   - Implement wallet connection button
   - Handle Moonbase Alpha network switching

2. **Display NFTs**:
   - Fetch token metadata from contract
   - Parse Base64-encoded JSON
   - Display audio player with IPFS gateway

3. **Marketplace Features**:
   - Deploy marketplace contract (separate contract)
   - Implement listing/buying functionality
   - Display royalty information

### Mainnet Deployment

When ready for production:

1. **Prepare Mainnet**:
   - Get GLMR tokens for gas
   - Update `.env` network to `moonbeam`
   - Change RPC to Moonbeam mainnet

2. **Deploy to Moonbeam**:
   ```bash
   # Update hardhat.config.js network
   # Deploy same way as testnet
   node scripts/deploy-simple.js
   ```

3. **Security Audit**:
   - Professional audit recommended for mainnet
   - Test all functions thoroughly
   - Set up multisig for artist role

---

## Troubleshooting

### Common Issues

**"Insufficient funds"**:
- Get DEV from [Moonbase Alpha Faucet](https://faucet.moonbeam.network)
- Wait 24 hours between faucet requests

**"Network mismatch"**:
- Ensure MetaMask is on Moonbase Alpha (Chain ID: 1287)
- Check RPC endpoint in wallet settings

**"Transaction reverted"**:
- Only artist can mint/configure
- Check supply cap not exceeded
- Verify function parameters

**"IPFS files not loading"**:
- Verify files pinned on Pinata
- Test with multiple gateways
- Use CIDv1 format (modern standard)

---

## Resources

### Documentation
- [Moonbeam Docs](https://docs.moonbeam.network/)
- [Moonscan Explorer](https://moonbase.moonscan.io)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [EIP-2981 Standard](https://eips.ethereum.org/EIPS/eip-2981)

### Tools
- [Remix IDE](https://remix.ethereum.org/)
- [Hardhat](https://hardhat.org/)
- [Pinata IPFS](https://pinata.cloud/)
- [MetaMask](https://metamask.io/)

### Community
- [Moonbeam Discord](https://discord.gg/moonbeam)
- [OpenZeppelin Forum](https://forum.openzeppelin.com/)
- [Ethereum Stack Exchange](https://ethereum.stackexchange.com/)

---

## Summary

✅ **Deployment**: Successfully deployed on Moonbase Alpha  
✅ **Network**: EVM-compatible Polkadot parachain (NOT Asset Hub)  
✅ **Standard**: ERC-721 with EIP-2981 royalties  
✅ **Features**: Multi-edition, on-chain metadata, artist controls  
✅ **Tools**: Ethers.js, MetaMask, Hardhat  

**Key Takeaway**: Your contract is on Moonbeam's testnet, which is an Ethereum-compatible environment within the Polkadot ecosystem, not a native Polkadot chain like Asset Hub. This means you use Ethereum tools (Solidity, MetaMask, ethers.js) rather than Polkadot-native tools (ink!, Polkadot.js).

---

*Last Updated: November 18, 2025*  
*Contract Version: 1.0.0*  
*Network: Moonbase Alpha Testnet*
