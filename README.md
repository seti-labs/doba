# Music NFT Marketplace - Polkadot Frontend

A comprehensive music NFT marketplace frontend built with Next.js 13+ and polkadot-ui components, supporting multi-network operations across Polkadot ecosystem chains.

## 🚀 Features

### Core Music NFT Functionality
- **Music NFT Minting**: Create audio NFTs with optional cover art and metadata stored on IPFS
- **Marketplace Operations**: List, buy, stream, and transfer music NFTs with fixed-price and auction support
- **Royalty System**: Automated royalty payments on secondary sales for artists
- **Collection Management**: Create and manage music NFT collections

### Web3 Integration
- **Multi-Network Support**: Local development, Paseo testnet, Rococo testnet, and Astar mainnet
- **Wallet Integration**: Seamless connection via polkadot-ui components
- **IPFS Storage**: Metadata and asset storage with Pinata and Web3.Storage support
- **Smart Contract Integration**: Ready for PSP34/PSP1155 music NFT contracts

### User Experience
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS
- **Responsive Design**: Mobile-first approach with optimized layouts
- **Real-time Updates**: TanStack React Query for efficient data fetching
- **Profile Management**: User profiles with music NFT collections and activity

## 🛠 Tech Stack

- **Framework**: Next.js 13+ with App Router and TypeScript
- **UI Components**: polkadot-ui (dedot integration) + shadcn/ui
- **Styling**: Tailwind CSS with CSS variables theming
- **State Management**: TanStack React Query for server state
- **Web3**: Dedot for Polkadot ecosystem integration
- **Storage**: IPFS with Pinata and Web3.Storage providers
- **Deployment**: Docker containerization with Nginx

## 📋 Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Git for version control
- Docker (optional, for containerized deployment)

## 🚀 Quick Start

### 1. Installation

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

### 2. Environment Configuration

Create a `.env.local` file in the root directory:

```env
# Network Configuration
NEXT_PUBLIC_DEFAULT_NETWORK=paseo
NEXT_PUBLIC_LOCAL_RPC_URL=ws://127.0.0.1:9944
NEXT_PUBLIC_PASEO_RPC_URL=wss://paseo.dotters.network
NEXT_PUBLIC_ROCOCO_RPC_URL=wss://rococo-rpc.polkadot.io
NEXT_PUBLIC_ASTAR_RPC_URL=wss://rpc.astar.network

# IPFS Configuration
NEXT_PUBLIC_IPFS_PROVIDER=pinata
NEXT_PUBLIC_PINATA_API_KEY=your_pinata_api_key
NEXT_PUBLIC_PINATA_SECRET_KEY=your_pinata_secret_key
NEXT_PUBLIC_WEB3_STORAGE_TOKEN=your_web3_storage_token

# Contract Addresses (update with deployed contract addresses)
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=
NEXT_PUBLIC_MARKETPLACE_CONTRACT_ADDRESS=

# Application Configuration
NEXT_PUBLIC_APP_NAME="Music NFT Marketplace"
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🌐 Network Configuration

### Supported Networks

| Network | Environment | RPC Endpoint |
|---------|-------------|-------------|
| Local | Development | `ws://127.0.0.1:9944` |
| Paseo | Testnet | `wss://paseo.dotters.network` |
| Rococo | Testnet | `wss://rococo-rpc.polkadot.io` |
| Astar | Mainnet | `wss://rpc.astar.network` |

### Network Switching

The application automatically connects to the network specified in `NEXT_PUBLIC_DEFAULT_NETWORK`. Users can switch networks through the wallet interface.

## 📁 Project Structure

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

## 🎨 Component Architecture

### polkadot-ui Integration

The application leverages polkadot-ui components for Web3 functionality:

```typescript
// Core polkadot-ui components used:
import { ConnectWallet } from '@polkadot-ui/react-connect-wallet'
import { AccountInfo } from '@polkadot-ui/react-account-info'
import { BalanceDisplay } from '@polkadot-ui/react-balance-display'
import { AddressInput } from '@polkadot-ui/react-address-input'
```

### Component Hierarchy

1. **Layout Components**: Navigation, headers, footers
2. **Page Components**: Full-page implementations
3. **Feature Components**: Music NFT cards, marketplace listings with audio players
4. **UI Components**: Buttons, forms, modals (shadcn/ui)
5. **Web3 Components**: Wallet connection, account management

## 💾 IPFS Integration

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

## 🔗 Smart Contract Integration

### Contract Services

The application includes service classes for smart contract interactions:

```typescript
// NFT Contract Operations
const nftService = new NFTContractService(api, contractAddress)
await nftService.mintNFT(to, tokenURI, royaltyRecipient, royaltyPercentage)

// Marketplace Operations
const marketplaceService = new MarketplaceContractService(api, contractAddress)
await marketplaceService.listNFT(tokenId, price, auction)
```

### Supported Standards

- **PSP34**: Polkadot Standard Proposal for Music NFTs
- **PSP1155**: Multi-token standard for fungible and non-fungible tokens
- **Custom Marketplace**: Fixed-price and auction mechanisms

## 🚢 Deployment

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

## 📊 Performance Optimization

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

## 🧪 Testing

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

## 🔧 Development Tools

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

## 📚 API Documentation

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

## 🐛 Troubleshooting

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

## 🤝 Contributing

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

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🔗 Resources

### Documentation
- [Next.js Documentation](https://nextjs.org/docs)
- [polkadot-ui Components](https://github.com/polkadot-ui)
- [Dedot Library](https://github.com/dedotdev/dedot)
- [Polkadot Developer Hub](https://polkadot.network/developers/)

### Community
- [Polkadot Discord](https://discord.gg/polkadot)
- [Substrate Stack Exchange](https://substrate.stackexchange.com/)
- [Web3 Foundation Grants](https://web3.foundation/grants/)

### Tools and Services
- [Pinata IPFS](https://pinata.cloud/)
- [Web3.Storage](https://web3.storage/)
- [Paseo Testnet](https://paseo.dotters.network/)
- [Astar Network](https://astar.network/)

## 📈 Roadmap

### Phase 1 (Current)
- ✅ Core NFT marketplace functionality
- ✅ polkadot-ui component integration
- ✅ IPFS metadata storage
- ✅ Multi-network support

### Phase 2 (Planned)
- [ ] Advanced auction mechanisms (Dutch auctions, reserve prices)
- [ ] NFT fractionalization and DeFi integration
- [ ] Cross-chain NFT transfers
- [ ] Advanced analytics and portfolio tracking

### Phase 3 (Future)
- [ ] AI-powered NFT recommendations
- [ ] Social features and creator tools
- [ ] Mobile app development
- [ ] Governance and community features

---

Built with ❤️ for the Polkadot ecosystem
