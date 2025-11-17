# Frontend Ethereum/Moonbase Alpha Integration

## Overview

The DOBA frontend has been updated to connect to **Moonbase Alpha** (Moonbeam's EVM-compatible testnet) instead of Polkadot Asset Hub. This enables Ethereum-style wallet connections using MetaMask and interaction with the deployed ERC-721 MintMusic smart contract.

---

## Key Changes

### 1. **Provider System**
- **Old**: `PolkadotProvider` using dedot/typink for Substrate chains
- **New**: `EthereumProvider` using ethers.js v6 for EVM chains

### 2. **Wallet Connection**
- **Old**: Polkadot.js extension for Substrate accounts
- **New**: MetaMask for Ethereum accounts

### 3. **Network Configuration**
- **Old**: Paseo, Rococo (Substrate testnets)
- **New**: Moonbase Alpha (EVM testnet), Moonbeam (EVM mainnet)

### 4. **Smart Contract Interaction**
- **Old**: PSP34/PSP1155 (Substrate standards)
- **New**: ERC-721 with EIP-2981 royalties (Ethereum standards)

---

## Architecture

### Provider (`/lib/ethereum-provider.tsx`)

```typescript
import { EthereumProvider, useEthereum } from '@/lib/ethereum-provider';

// Wrap app with provider
<EthereumProvider defaultNetwork={MOONBASE_ALPHA}>
  {children}
</EthereumProvider>

// Use in components
const { 
  isConnected, 
  account, 
  provider, 
  signer,
  connect,
  disconnect 
} = useEthereum();
```

### Wallet Connection (`/components/connect-wallet.tsx`)

```typescript
import { ConnectWallet } from '@/components/connect-wallet';

// Simple usage
<ConnectWallet />
```

Features:
- MetaMask connection
- Network switching (Moonbase Alpha ↔ Moonbeam)
- Account display with balance
- Copy address to clipboard
- View on block explorer
- Disconnect functionality

### Contract Interaction (`/hooks/use-mint-music-contract.ts`)

```typescript
import { useMintMusicContract } from '@/hooks/use-mint-music-contract';

function MyComponent() {
  const { 
    getContractInfo,
    getTokenMetadata,
    mint,
    mintBatch,
    transfer 
  } = useMintMusicContract();

  // Get contract information
  const info = await getContractInfo();
  // { artist, supplyCap, totalMinted, remainingSupply }

  // Mint an NFT
  const result = await mint(recipientAddress);
  // { success, transactionHash, tokenId }

  // Get token metadata
  const metadata = await getTokenMetadata(1);
  // { name, description, image, audio, attributes }
}
```

---

## Available Networks

### Moonbase Alpha (Testnet) - Default
```typescript
{
  name: "Moonbase Alpha",
  chainId: 1287,
  rpcUrl: "https://rpc.api.moonbase.moonbeam.network",
  nativeCurrency: { name: "DEV", symbol: "DEV", decimals: 18 },
  blockExplorer: "https://moonbase.moonscan.io",
  faucet: "https://faucet.moonbeam.network"
}
```

### Moonbeam (Mainnet)
```typescript
{
  name: "Moonbeam",
  chainId: 1284,
  rpcUrl: "https://rpc.api.moonbeam.network",
  nativeCurrency: { name: "GLMR", symbol: "GLMR", decimals: 18 },
  blockExplorer: "https://moonscan.io"
}
```

---

## Contract Interface

### Deployed Contract
**Address**: `0x5C1244373Dc747f6B23B956212c796673A0Aa77f`  
**Network**: Moonbase Alpha  
**Standard**: ERC-721 + EIP-2981

### Read Functions
```typescript
// Contract info
getContractInfo() → { artist, supplyCap, totalMinted, remainingSupply }

// Token metadata (on-chain Base64 JSON)
getTokenMetadata(tokenId) → { name, description, image, audio, attributes }

// User balance
getBalance(address?) → string

// Royalty info
getRoyaltyInfo(tokenId, salePrice) → { receiver, royaltyAmount, royaltyPercentage }
```

### Write Functions (Require Wallet Connection)
```typescript
// Mint single NFT (artist only)
mint(toAddress?) → { success, transactionHash, tokenId }

// Batch mint (artist only)
mintBatch(quantity, toAddress?) → { success, transactionHash, quantity }

// Transfer NFT
transfer(tokenId, toAddress) → { success, transactionHash }

// Approve NFT for transfer/marketplace
approve(tokenId, spenderAddress) → { success, transactionHash }
```

---

## Usage Examples

### 1. Connect Wallet
```tsx
import { ConnectWallet } from '@/components/connect-wallet';

export function Header() {
  return (
    <header>
      <ConnectWallet />
    </header>
  );
}
```

### 2. Display Contract Info
```tsx
import { ContractInfo } from '@/components/contract-info';

export function Dashboard() {
  return (
    <div>
      <h1>Contract Stats</h1>
      <ContractInfo />
    </div>
  );
}
```

### 3. Mint NFT
```tsx
'use client';

import { useMintMusicContract } from '@/hooks/use-mint-music-contract';
import { Button } from '@/components/ui/button';

export function MintButton() {
  const { mint, isLoading } = useMintMusicContract();

  const handleMint = async () => {
    const result = await mint(); // Mint to connected account
    
    if (result.success) {
      alert(`Minted! Token ID: ${result.tokenId}`);
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  return (
    <Button onClick={handleMint} disabled={isLoading}>
      {isLoading ? 'Minting...' : 'Mint NFT'}
    </Button>
  );
}
```

### 4. Check Connection Status
```tsx
'use client';

import { useEthereum } from '@/lib/ethereum-provider';

export function ConnectionStatus() {
  const { isConnected, account, currentNetwork, balance } = useEthereum();

  if (!isConnected) {
    return <p>Please connect your wallet</p>;
  }

  return (
    <div>
      <p>Connected: {account}</p>
      <p>Network: {currentNetwork?.name}</p>
      <p>Balance: {balance} {currentNetwork?.nativeCurrency.symbol}</p>
    </div>
  );
}
```

### 5. Switch Network
```tsx
'use client';

import { useEthereum, MOONBASE_ALPHA, MOONBEAM } from '@/lib/ethereum-provider';
import { Button } from '@/components/ui/button';

export function NetworkSwitcher() {
  const { switchNetwork, currentNetwork } = useEthereum();

  return (
    <div>
      <Button 
        onClick={() => switchNetwork(MOONBASE_ALPHA.chainId)}
        disabled={currentNetwork?.chainId === MOONBASE_ALPHA.chainId}
      >
        Switch to Testnet
      </Button>
      
      <Button 
        onClick={() => switchNetwork(MOONBEAM.chainId)}
        disabled={currentNetwork?.chainId === MOONBEAM.chainId}
      >
        Switch to Mainnet
      </Button>
    </div>
  );
}
```

---

## Environment Variables

```bash
# Network Configuration
NEXT_PUBLIC_NETWORK=moonbase
NEXT_PUBLIC_RPC_ENDPOINT=wss://wss.api.moonbase.moonbeam.network

# Contract Addresses
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=0x5C1244373Dc747f6B23B956212c796673A0Aa77f
NEXT_PUBLIC_MARKETPLACE_CONTRACT_ADDRESS=

# IPFS Configuration
NEXT_PUBLIC_IPFS_PROVIDER=pinata
NEXT_PUBLIC_PINATA_API_KEY=your_api_key
NEXT_PUBLIC_PINATA_API_SECRET=your_api_secret
NEXT_PUBLIC_PINATA_GATEWAY=https://gateway.pinata.cloud/ipfs/
```

---

## Testing

### 1. Get Test Tokens
Visit [Moonbase Alpha Faucet](https://faucet.moonbeam.network) to get DEV tokens.

### 2. Add Network to MetaMask
The app will automatically prompt to add Moonbase Alpha when connecting.

Manually add:
- Network Name: `Moonbase Alpha`
- RPC URL: `https://rpc.api.moonbase.moonbeam.network`
- Chain ID: `1287`
- Currency: `DEV`

### 3. Test Contract Interaction
```bash
# Run development server
npm run dev

# Open http://localhost:3000
# Click "Connect Wallet"
# Switch to Moonbase Alpha if needed
# View contract info on homepage
```

---

## Migration from Polkadot

### Removed Dependencies
- `typink` - Substrate contract interactions
- `dedot` - Dedot library for Polkadot
- `@polkadot/api` - Can be removed if no longer used

### Keep These
- `ethers` - Ethereum interaction (already installed)
- `@tanstack/react-query` - Data fetching (reused)
- UI libraries (shadcn/ui, Radix UI)

### Update Imports
```typescript
// Old
import { PolkadotProvider } from '@/lib/polkadot-provider.dedot';
import { ConnectWallet } from '@/components/connect-wallet.dedot';

// New
import { EthereumProvider } from '@/lib/ethereum-provider';
import { ConnectWallet } from '@/components/connect-wallet';
```

---

## Troubleshooting

### MetaMask Not Detected
```typescript
// Check if MetaMask is installed
if (typeof window.ethereum === 'undefined') {
  alert('Please install MetaMask');
  window.open('https://metamask.io/download/', '_blank');
}
```

### Wrong Network
```typescript
// The app auto-prompts to switch networks
// Users can also use the network switcher in wallet dialog
```

### Transaction Failed
```typescript
// Common issues:
// 1. Insufficient DEV balance → Get from faucet
// 2. Not artist → Only artist can mint
// 3. Supply cap reached → Check contract info
// 4. Gas estimation failed → Check contract state
```

### Contract Not Loading
```typescript
// Check environment variable
console.log(process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS);

// Should output: 0x5C1244373Dc747f6B23B956212c796673A0Aa77f
```

---

## Next Steps

1. **Create Mint Page** - Build UI for minting music NFTs
2. **Create Explore Page** - Display all minted tokens
3. **Create Profile Page** - Show user's NFT collection
4. **Add Marketplace** - Deploy marketplace contract for trading
5. **Add Audio Player** - Stream music from IPFS
6. **Add Metadata Management** - Update token metadata interface

---

## Resources

- [Moonbeam Docs](https://docs.moonbeam.network/)
- [Ethers.js v6 Docs](https://docs.ethers.org/v6/)
- [EIP-2981 Standard](https://eips.ethereum.org/EIPS/eip-2981)
- [MetaMask Docs](https://docs.metamask.io/)
- [Moonscan Explorer](https://moonbase.moonscan.io)

---

*Last Updated: November 18, 2025*
