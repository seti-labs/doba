# Doba - Decentralized Music NFT Platform

Doba is an enterprise-grade music NFT marketplace built on Moonbase Alpha testnet, leveraging EVM-compatible smart contracts within the Polkadot ecosystem. Features production-ready ERC-721 NFTs with EIP-2981 royalty standards, IPFS-based decentralized storage, and comprehensive Web3 integration.

## Table of Contents

- [Deployment Information](#deployment-information)
- [System Architecture](#system-architecture)
- [Core Features](#core-features)
- [Technology Stack](#technology-stack)
- [Architectural Decisions](#architectural-decisions)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Network Configuration](#network-configuration)
- [Project Structure](#project-structure)
- [Smart Contract Integration](#smart-contract-integration)
- [IPFS Integration](#ipfs-integration)
- [Development Tools](#development-tools)
- [Testing](#testing)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Resources](#resources)

## Deployment Information

| Property | Value |
|----------|-------|
| **Smart Contract** | [0x5C1244373Dc747f6B23B956212c796673A0Aa77f](https://moonbase.moonscan.io/address/0x5C1244373Dc747f6B23B956212c796673A0Aa77f) |
| **Network** | Moonbase Alpha Testnet |
| **Chain ID** | 1287 |
| **Architecture** | EVM-compatible Solidity contracts on Moonbeam parachain |
| **Consensus** | Polkadot Relay Chain validation |
| **Storage** | Decentralized IPFS (Pinata) |
| **Standards** | ERC-721, EIP-2981 (Royalties), EIP-1155 (future) |

## System Architecture

### Blockchain Infrastructure
```
┌─────────────────────────────────────────────────────────┐
│                  Frontend Layer (Next.js)               │
│  React 19 • TypeScript • shadcn/ui • TailwindCSS v4    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ├──── Ethers.js v6 Provider
                     │
┌────────────────────┴────────────────────────────────────┐
│           Moonbase Alpha Testnet (EVM Layer)            │
│  Chain ID: 1287 • RPC: https://rpc.api.moonbase...      │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │   MintMusic Smart Contract (Solidity 0.8.20)   │    │
│  │   • ERC-721 Token Standard                      │    │
│  │   • EIP-2981 Royalty Implementation             │    │
│  │   • Supply Cap Management                       │    │
│  │   • Batch Minting Support                       │    │
│  │   Address: 0x5C1244373Dc747f6B23B956212c796... │    │
│  └────────────────────────────────────────────────┘    │
└────────────────────┬────────────────────────────────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
┌────────▼──────────┐   ┌───────▼──────────┐
│ Polkadot Relay    │   │  IPFS Network    │
│ Chain Validation  │   │  (Pinata)        │
│ • Consensus       │   │  • Audio Files   │
│ • Finality        │   │  • Cover Art     │
│ • Cross-chain     │   │  • Metadata JSON │
└───────────────────┘   └──────────────────┘
```

### Technical Advantages
- **EVM Compatibility**: Full Ethereum tooling support (Hardhat, Ethers.js, MetaMask)
- **Polkadot Security**: Inherits security from Polkadot Relay Chain's shared security model
- **Low Gas Fees**: Significantly lower transaction costs compared to Ethereum mainnet
- **Fast Finality**: ~12 second block times with probabilistic finality
- **Cross-Chain Ready**: Native interoperability with Polkadot parachains via XCM
- **Decentralized Storage**: IPFS ensures perpetual content availability

## Core Features

### NFT Minting Pipeline
- **Multi-Step Upload Process**: Audio → Cover Art → Metadata → On-chain Minting
- **IPFS Integration**: Automatic upload to distributed storage with CIDv1 hashing
- **Format Support**: MP3, WAV, FLAC, AAC, OGG, M4A (max 50MB)
- **Metadata Standards**: ERC-721 compliant with audio-specific extensions
- **Real-time Progress**: Visual feedback for each upload and transaction step
- **Transaction Verification**: Direct links to Moonscan block explorer

### Smart Contract Features
- **ERC-721 Implementation**: OpenZeppelin v5 battle-tested contracts
- **EIP-2981 Royalties**: Automatic royalty distribution on secondary sales (0-50%)
- **Supply Management**: Configurable caps with remaining supply tracking
- **Batch Operations**: Gas-optimized multi-NFT minting
- **Access Control**: Role-based permissions for administrative functions
- **Event Emissions**: Comprehensive logging for off-chain indexing

### Web3 Integration
- **Wallet Support**: MetaMask, WalletConnect, Coinbase Wallet (extensible)
- **Network Management**: Automatic network detection and switching
- **Transaction Handling**: Error recovery, retry logic, and user-friendly messages
- **Balance Tracking**: Real-time DEV balance monitoring
- **Gas Estimation**: Pre-transaction cost calculation
- **Event Listening**: Reactive updates on blockchain state changes

### User Interface
- **Component Library**: shadcn/ui with Radix UI primitives (40+ components)
- **Design System**: Consistent styling with Tailwind CSS v4 and oklch colors
- **Responsive Layout**: Mobile-first design with breakpoint optimization
- **Accessibility**: WCAG 2.1 AA compliance, keyboard navigation, screen reader support
- **State Management**: TanStack React Query for server state synchronization
- **Form Validation**: Zod schemas with real-time error feedback

## Technology Stack

### Frontend
| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Framework** | Next.js | 15.5.4 | React metaframework with App Router |
| **Language** | TypeScript | 5.7+ | Type-safe development |
| **UI Library** | React | 19.1.0 | Component-based architecture |
| **Styling** | Tailwind CSS | 4.0+ | Utility-first CSS framework |
| **Components** | shadcn/ui + Radix | Latest | Accessible component primitives |
| **State** | TanStack Query | 5.0+ | Server state management |
| **Forms** | React Hook Form | 7.54+ | Performant form handling |

### Blockchain
| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Smart Contracts** | Solidity | 0.8.20 | Contract development language |
| **Standards** | OpenZeppelin | 5.x | Audited contract templates |
| **Web3 Library** | Ethers.js | 6.15.0 | Ethereum interaction |
| **Network** | Moonbase Alpha | - | EVM-compatible testnet |
| **Development** | Hardhat | 3.0+ | Contract compilation & deployment |
| **Testing** | Chai + Mocha | Latest | Contract testing framework |

### Infrastructure
| Category | Technology | Purpose |
|----------|-----------|---------|
| **Storage** | IPFS (Pinata) | Decentralized file storage |
| **Gateways** | Pinata, Cloudflare | IPFS content delivery |
| **RPC** | Moonbeam RPC | Blockchain node access |
| **Explorer** | Moonscan | Transaction verification |
| **Package Manager** | npm/pnpm | Dependency management |

## Architectural Decisions

### Why Moonbase Alpha (Moonbeam Ecosystem)?

**EVM Compatibility with Polkadot Benefits**
- Leverage existing Ethereum tooling (Hardhat, Ethers.js, MetaMask) without modification
- Inherit Polkadot's shared security model through parachain architecture
- Access to cross-chain messaging (XCM) for future interoperability
- Significantly lower gas costs compared to Ethereum mainnet (90%+ reduction)
- Fast block finality (~12s) enables better UX for NFT minting operations

**Production Readiness**
- Battle-tested EVM implementation with full Ethereum London compatibility
- OpenZeppelin v5 contracts audited by industry leaders
- Active mainnet (Moonbeam) with $200M+ TVL validates production viability
- Clear upgrade path from testnet to mainnet with identical contract addresses

### Why IPFS for NFT Storage?

**Decentralization & Permanence**
- Content-addressable storage ensures immutable references (CIDv1)
- Distributed network prevents single point of failure
- No reliance on centralized servers for NFT metadata or media
- Gateway redundancy (Pinata, Cloudflare, public gateways)

**Cost Efficiency**
- Pay once for permanent storage vs. recurring cloud hosting fees
- Pinata free tier (1GB) sufficient for 50-100 music NFTs
- No bandwidth charges for content delivery through public gateways

### Technical Trade-offs

| Decision | Alternative Considered | Rationale |
|----------|----------------------|-----------|
| **Moonbase Alpha** | Ethereum Sepolia | 90% lower gas fees, Polkadot interoperability, same EVM experience |
| **Ethers.js v6** | Viem | Mature ecosystem, extensive documentation, MetaMask optimization |
| **Next.js 15** | Remix/Vite | App Router performance, React 19 features, SEO optimization |
| **IPFS (Pinata)** | Arweave | Lower barrier to entry, free tier, established standard |
| **ERC-721** | ERC-1155 | Industry standard for unique NFTs, better marketplace support |
| **Tailwind v4** | CSS-in-JS | Zero runtime cost, optimized bundle size, design system flexibility |

## Prerequisites

### Required
- **Node.js**: 18.x or higher (LTS recommended)
- **Package Manager**: npm 9+, yarn 1.22+, or pnpm 8+
- **Git**: Latest stable version
- **MetaMask**: Browser extension or mobile app

### Recommended
- **VS Code**: With ESLint, Prettier, and TypeScript extensions
- **Hardhat**: For smart contract development and testing
- **Docker**: For containerized deployment (optional)

### Accounts & API Keys
- **Pinata Account**: Free tier at https://pinata.cloud
- **Moonbase Alpha Wallet**: With test DEV tokens from faucet
- **GitHub Account**: For repository access and CI/CD

## Installation & Setup

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd nft-marketplace

# Install dependencies
npm install
# or
yarn install
# or
pnpm install
```

### Environment Configuration

Create a `.env.local` file in the root directory:

```bash
# Copy the example file
cp .env.local.example .env.local
```

Then edit `.env.local` with your configuration:

```env
# IPFS Configuration (Required for NFT minting)
NEXT_PUBLIC_IPFS_PROVIDER=pinata
NEXT_PUBLIC_PINATA_API_KEY=your_pinata_api_key_here
NEXT_PUBLIC_PINATA_API_SECRET=your_pinata_api_secret_here

# Smart Contract Address (MintMusic on Moonbase Alpha)
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=0x5C1244373Dc747f6B23B956212c796673A0Aa77f

# Network Configuration
NEXT_PUBLIC_CHAIN_ID=1287
NEXT_PUBLIC_RPC_URL=https://rpc.api.moonbase.moonbeam.network

# Application URL (for metadata external_url field)
NEXT_PUBLIC_APP_URL=http://localhost:3001
```

**Note**: Obtain your Pinata API keys from [https://app.pinata.cloud/keys](https://app.pinata.cloud/keys)

For comprehensive IPFS setup instructions, refer to [IPFS_SETUP_GUIDE.md](./IPFS_SETUP_GUIDE.md)

### Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Network Configuration

### Supported Networks

| Network | Type | Chain ID | RPC Endpoint | Block Explorer |
|---------|------|----------|--------------|----------------|
| Moonbase Alpha | Testnet | 1287 | `https://rpc.api.moonbase.moonbeam.network` | [Moonscan](https://moonbase.moonscan.io) |
| Moonbeam | Mainnet | 1284 | `https://rpc.api.moonbeam.network` | [Moonscan](https://moonscan.io) |
| Moonriver | Kusama | 1285 | `https://rpc.api.moonriver.moonbeam.network` | [Moonscan](https://moonriver.moonscan.io) |

### Network Details

**Moonbase Alpha (Current Deployment)**:
- EVM-compatible Polkadot parachain testnet
- Native token: DEV
- [Faucet](https://faucet.moonbeam.network) for test tokens
- Full Ethereum compatibility (Web3, ethers.js)

### Adding to MetaMask

Moonbase Alpha:
```
Network Name: Moonbase Alpha
RPC URL: https://rpc.api.moonbase.moonbeam.network
Chain ID: 1287
Currency Symbol: DEV
Block Explorer: https://moonbase.moonscan.io
```

## Project Structure

```
├── app/                    # Next.js 13+ App Router
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Home page
│   ├── explore/           # Music NFT browsing and search
│   ├── create/            # Music NFT minting interface
│   ├── profile/           # User profile and collections
│   └── globals.css        # Global styles and CSS variables
├── components/            # Reusable React components
│   ├── ui/               # shadcn/ui components
│   ├── pages/            # Page-specific components
│   ├── layout/           # Layout components
│   └── common/           # Shared components
├── lib/                  # Utility libraries and services
│   ├── contracts.ts      # Smart contract interactions
│   ├── ipfs.ts          # IPFS service abstraction
│   ├── utils.ts         # General utilities
│   └── validations.ts   # Form validation schemas
├── hooks/               # Custom React hooks
├── types/               # TypeScript type definitions
├── public/              # Static assets
├── scripts/             # Deployment and utility scripts
└── docs/                # Additional documentation
```

## Smart Contract Integration

### MintMusic Contract

**Contract Details** (Deployed on Moonbase Alpha):
- Address: `0x5C1244373Dc747f6B23B956212c796673A0Aa77f`
- Standard: ERC-721 with EIP-2981 Royalties
- Features: 
  - Multiple copies per track (configurable supply cap: 10,000)
  - On-chain metadata with Base64-encoded JSON
  - 7% default royalty for secondary sales
  - Artist-controlled minting and configuration
  - Gas-optimized batch minting

```typescript
// Core contract interactions using ethers.js:
import { ethers } from 'ethers'
import MintMusicABI from './artifacts/MintMusic.json'

const contract = new ethers.Contract(
  '0x5C1244373Dc747f6B23B956212c796673A0Aa77f',
  MintMusicABI,
  signer
)

// Mint a music NFT
await contract.mint(recipientAddress)

// Set royalty information
await contract.setRoyaltyInfo(royaltyRecipient, 700) // 7%

// Batch mint for gas efficiency
await contract.mintBatch(recipientAddress, 10)
```

### Component Hierarchy

1. **Layout Components**: Navigation, headers, footers
2. **Page Components**: Full-page implementations
3. **Feature Components**: Music NFT cards, marketplace listings with audio players
4. **UI Components**: Buttons, forms, modals (shadcn/ui)
5. **Web3 Components**: Wallet connection, account management

## IPFS Integration

### Supported Providers

- **Pinata**: Professional IPFS pinning service
- **Web3.Storage**: Decentralized storage by Protocol Labs

### Configuration

```typescript
// IPFS Service Configuration
const ipfsConfig = {
  provider: process.env.NEXT_PUBLIC_IPFS_PROVIDER, // 'pinata' or 'web3storage'
  pinata: {
    apiKey: process.env.NEXT_PUBLIC_PINATA_API_KEY,
    secretKey: process.env.NEXT_PUBLIC_PINATA_SECRET_KEY,
  },
  web3Storage: {
    token: process.env.NEXT_PUBLIC_WEB3_STORAGE_TOKEN,
  }
}
```

### Usage Example

```typescript
import { IPFSService } from '@/lib/ipfs'

const ipfs = new IPFSService()

// Upload Music NFT metadata
const metadata = await ipfs.createAudioNFTWithMetadata({
  name: "My Music Track",
  description: "A unique digital asset",
  image: fileObject,
  attributes: [
    { trait_type: "Rarity", value: "Legendary" }
  ]
})
```

## Contract Interaction CLI

### Available Commands

The project includes CLI tools for contract management:

```bash
# View contract information
node scripts/interact.js info

# Set royalty percentage
node scripts/interact.js setRoyalty [recipient] [percentage]

# Mint single NFT
node scripts/interact.js mint [toAddress]

# Batch mint NFTs (gas optimized)
node scripts/interact.js mintBatch [toAddress] [quantity]

# Update supply cap
node scripts/interact.js setSupplyCap <newCap>

# View token metadata
node scripts/interact.js getTokenURI <tokenId>

# Transfer artist role
node scripts/interact.js transferArtist <newArtistAddress>
```

### Contract Architecture

- **ERC-721**: Standard NFT implementation with metadata
- **EIP-2981**: Royalty standard for marketplace integration
- **Ownable**: Access control for administrative functions
- **Base64**: On-chain metadata encoding
- **Optimized**: 200 runs for deployment gas efficiency

## Deployment

### Using Docker

1. **Build the Docker image**:
```bash
docker build -t nft-marketplace .
```

2. **Run with Docker Compose**:
```bash
docker-compose up -d
```

### Using the Deployment Script

The included deployment script supports multiple environments:

```bash
# Make the script executable
chmod +x scripts/deploy.sh

# Deploy to development
./scripts/deploy.sh dev

# Deploy to staging
./scripts/deploy.sh staging

# Deploy to production
./scripts/deploy.sh prod
```

### Manual Deployment

1. **Build the application**:
```bash
npm run build
```

2. **Start the production server**:
```bash
npm start
```

### Environment-Specific Configuration

Create environment-specific files:
- `.env.development`
- `.env.staging`
- `.env.production`

## Performance Optimization

### Image Optimization

- Next.js Image component for automatic optimization
- WebP format support with fallbacks
- Responsive images with srcSet generation

### Code Splitting

- Automatic code splitting via Next.js App Router
- Dynamic imports for heavy components
- Route-based splitting for optimal loading

### Caching Strategy

- TanStack React Query for server state caching
- Next.js static generation for pages
- IPFS content addressing for immutable assets

## Testing

### Running Tests

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Test coverage
npm run test:coverage
```

### Testing Strategy

- **Unit Tests**: Component logic and utilities
- **Integration Tests**: API interactions and workflows
- **E2E Tests**: User journeys and critical paths

## Development Tools

### Code Quality

```bash
# Linting
npm run lint

# Type checking
npm run type-check

# Formatting
npm run format
```

### Development Scripts

- `npm run dev`: Development server with hot reloading
- `npm run build`: Production build
- `npm run start`: Production server
- `npm run analyze`: Bundle analysis

## API Documentation

### Contract Methods

#### Music NFT Contract (PSP34)

```typescript
interface INFTContract {
  mintNFT(to: string, tokenURI: string, royaltyRecipient?: string, royaltyPercentage?: number): Promise<TransactionResult>
  transferNFT(from: string, to: string, tokenId: number): Promise<TransactionResult>
  approve(to: string, tokenId: number): Promise<TransactionResult>
  setApprovalForAll(operator: string, approved: boolean): Promise<TransactionResult>
  ownerOf(tokenId: number): Promise<string>
  tokenURI(tokenId: number): Promise<string>
  royaltyInfo(tokenId: number, salePrice: bigint): Promise<{ receiver: string, royaltyAmount: bigint }>
}
```

#### Marketplace Contract

```typescript
interface IMarketplaceContract {
  listNFT(tokenId: number, price: bigint, auction?: boolean): Promise<TransactionResult>
  buyNFT(tokenId: number): Promise<TransactionResult>
  cancelListing(tokenId: number): Promise<TransactionResult>
  placeBid(tokenId: number, bidAmount: bigint): Promise<TransactionResult>
  endAuction(tokenId: number): Promise<TransactionResult>
  getListing(tokenId: number): Promise<MarketplaceListing>
  getActiveListings(): Promise<MarketplaceListing[]>
}
```

### IPFS Service API

```typescript
interface IIPFSService {
  uploadFile(file: File): Promise<{ hash: string, url: string }>
  uploadMetadata(metadata: NFTMetadata): Promise<{ hash: string, url: string }>
  createNFTWithMetadata(nftData: CreateNFTData): Promise<NFTMetadata & { metadataURI: string }>
  validateFile(file: File): Promise<boolean>
  getFileFromHash(hash: string): Promise<File>
}
```

## Troubleshooting

### Common Issues

#### 1. Wallet Connection Issues

**Problem**: Wallet fails to connect or shows incorrect network

**Solutions**:
- Verify wallet extension is installed and unlocked
- Check network configuration in `.env.local`
- Ensure RPC endpoints are accessible
- Clear browser cache and wallet data

#### 2. IPFS Upload Failures

**Problem**: File uploads to IPFS fail or timeout

**Solutions**:
- Verify IPFS provider credentials in environment variables
- Check file size limits (10MB default)
- Ensure supported file formats (images: jpg, png, gif, webp)
- Test IPFS provider API endpoints

#### 3. Smart Contract Interaction Errors

**Problem**: Contract calls fail or return unexpected results

**Solutions**:
- Verify contract addresses in environment configuration
- Check network connection and RPC endpoint status
- Ensure wallet has sufficient balance for gas fees
- Validate contract ABI matches deployed version

#### 4. Build and Deployment Issues

**Problem**: Build fails or deployment errors

**Solutions**:
- Run `npm run type-check` to identify TypeScript errors
- Check Node.js version compatibility (18+)
- Verify all environment variables are set
- Clear `.next` cache directory

### Debug Mode

Enable debug mode by setting:

```env
NEXT_PUBLIC_DEBUG=true
NODE_ENV=development
```

This enables:
- Detailed error logging
- Network request debugging
- Contract interaction tracing
- Performance monitoring

### Performance Monitoring

Monitor application performance:

```bash
# Bundle analysis
npm run analyze

# Performance profiling
npm run profile

# Lighthouse audit
npm run audit
```

## Contributing

### Development Workflow

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

### Code Standards

- TypeScript strict mode enabled
- ESLint and Prettier for code formatting
- Conventional commits for commit messages
- Component-driven development approach

### Testing Requirements

- Unit tests for all utilities and hooks
- Integration tests for API interactions
- E2E tests for critical user journeys
- Minimum 80% code coverage

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Resources

### Documentation
- [Next.js Documentation](https://nextjs.org/docs)
- [Moonbeam Documentation](https://docs.moonbeam.network/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Ethers.js Documentation](https://docs.ethers.org/v6/)
- [EIP-2981 Royalty Standard](https://eips.ethereum.org/EIPS/eip-2981)

### Community
- [Moonbeam Discord](https://discord.gg/moonbeam)
- [Ethereum Stack Exchange](https://ethereum.stackexchange.com/)
- [OpenZeppelin Forum](https://forum.openzeppelin.com/)

### Tools and Services
- [Pinata IPFS](https://pinata.cloud/)
- [Moonbase Alpha Faucet](https://faucet.moonbeam.network)
- [Moonscan Block Explorer](https://moonbase.moonscan.io)
- [Hardhat Development Environment](https://hardhat.org/)
- [Remix IDE](https://remix.ethereum.org/)

## Roadmap

### Phase 1: Foundation (Completed)
- ERC-721 music NFT smart contract with EIP-2981 royalties
- Deployed on Moonbase Alpha testnet
- IPFS metadata storage with Pinata integration
- CLI tools for contract interaction
- On-chain metadata with Base64 encoding
- Configurable supply caps and batch minting capabilities

### Phase 2: Core Marketplace (In Progress)
- Frontend marketplace integration with deployed contract
- Marketplace smart contract implementation (listings, offers, auctions)
- Wallet connection infrastructure (MetaMask, WalletConnect)
- Audio player component for music NFT streaming
- Artist profile pages with comprehensive collection management
- Real-time NFT minting with progress tracking

### Phase 3: Production Deployment (Planned)
- Mainnet deployment on Moonbeam network
- Advanced auction mechanisms (Dutch auctions, reserve prices, time-based bidding)
- Cross-chain NFT bridge implementation (Moonbeam ↔ Ethereum)
- Mobile-responsive optimization and PWA support
- Analytics dashboard for artists (sales metrics, royalty tracking)
- Enhanced marketplace features (bundle sales, fractional ownership)

### Phase 4: Ecosystem Expansion (Future)
- AI-powered music discovery and personalized recommendations
- Social features integration (comments, likes, shares, follows)
- Advanced creator tools (bulk upload, batch metadata management)
- Governance token implementation and DAO structure
- Layer-2 scaling solutions for reduced transaction costs
- Integration with major music streaming platforms

---

**Doba** - Enterprise NFT Platform for the Moonbeam and Polkadot Ecosystem
