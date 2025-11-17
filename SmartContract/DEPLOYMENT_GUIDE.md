# MintMusic - Complete Deployment & Testing Guide

## 📋 Table of Contents
1. [Remix Setup & Deployment](#remix-setup--deployment)
2. [Example Metadata JSON](#example-metadata-json)
3. [Remix Testing Examples](#remix-testing-examples)
4. [IPFS Upload Guide](#ipfs-upload-guide)
5. [Security & Testing Recommendations](#security--testing-recommendations)

---

## 🚀 Remix Setup & Deployment

### Step 1: Prepare Your Files
1. Open [Remix IDE](https://remix.ethereum.org)
2. Create a new file: `MintMusic.sol`
3. Copy and paste the complete contract code

### Step 2: Configure Compiler
1. Click on "Solidity Compiler" tab (left sidebar)
2. Select compiler version: **0.8.20** or higher (0.8.x)
3. Enable optimization: **200 runs** (recommended for gas efficiency)
4. Click "Compile MintMusic.sol"
5. Verify there are no errors

### Step 3: Import OpenZeppelin Contracts
Remix will automatically import OpenZeppelin contracts from GitHub when you compile. The following imports are used:
- `@openzeppelin/contracts/token/ERC721/ERC721.sol`
- `@openzeppelin/contracts/token/common/ERC2981.sol`
- `@openzeppelin/contracts/access/Ownable.sol`
- `@openzeppelin/contracts/utils/Counters.sol`
- `@openzeppelin/contracts/utils/Base64.sol`
- `@openzeppelin/contracts/utils/Strings.sol`

### Step 4: Deploy Contract
1. Click on "Deploy & Run Transactions" tab (left sidebar)
2. Select **Environment**:
   - "Injected Provider - MetaMask" for testnets/mainnet (Moonbeam/Moonbase)
   - "Remix VM" for local testing
3. Select **Contract**: MintMusic
4. Expand the deploy form and fill in constructor parameters:

**Constructor Parameters:**
```
_TRACKNAME: "Moonlight Sonata"
_ARTISTNAME: "Digital Beethoven"
_AUDIOURI: "ipfs://QmYourAudioHash"
_COVERARTURI: "ipfs://QmYourCoverArtHash"
_DESCRIPTION: "A modern reimagining of Beethoven's masterpiece"
_GENRE: "Classical Electronic"
_RELEASEYEAR: 2025
_ALBUMNAME: "Digital Classics Vol. 1"
```

5. Click **"transact"** (orange button)
6. Confirm transaction in MetaMask
7. Wait for confirmation - copy the contract address!

### Step 5: Verify Deployment
After deployment, you should see:
- Contract address in the console
- Deployed contract instance in the "Deployed Contracts" section
- All contract functions available for interaction

---

## 📝 Example Metadata JSON

When you call `tokenURI(1)` for token #1, the contract returns a base64-encoded JSON that decodes to:

```json
{
  "name": "Moonlight Sonata #1",
  "description": "A modern reimagining of Beethoven's masterpiece",
  "image": "ipfs://QmYourCoverArtHash",
  "audio": "ipfs://QmYourAudioHash",
  "attributes": [
    {
      "trait_type": "Artist",
      "value": "Digital Beethoven"
    },
    {
      "trait_type": "Genre",
      "value": "Classical Electronic"
    },
    {
      "trait_type": "Release Year",
      "value": "2025"
    },
    {
      "trait_type": "Album",
      "value": "Digital Classics Vol. 1"
    },
    {
      "trait_type": "Edition",
      "value": "1 of 10000"
    }
  ]
}
```

This format is compatible with:
- OpenSea
- Rarible
- Foundation
- Other NFT marketplaces supporting ERC-721 metadata standard

---

## 🧪 Remix Testing Examples

### Example 1: Check Initial State
```javascript
// After deployment, call these view functions:

artist()
// Returns: 0xYourDeployerAddress

supplyCap()
// Returns: 10000

totalMinted()
// Returns: 0

remainingSupply()
// Returns: 10000
```

### Example 2: Set Royalty Information
```javascript
// Set 7% royalty to artist wallet
setRoyaltyInfo(
  "0xYourArtistWalletAddress",  // recipient
  700                             // 7% = 700 basis points
)
// ✅ Transaction succeeds (only artist can call)

// Verify royalty settings
royaltyInfo(
  1,                    // tokenId (any valid ID)
  1000000000000000000   // salePrice in wei (1 ETH = 10^18 wei)
)
// Returns:
// receiver: 0xYourArtistWalletAddress
// royaltyAmount: 70000000000000000 (0.07 ETH = 7% of 1 ETH)
```

### Example 3: Mint First Token
```javascript
// Mint token #1 to a collector's address
mint("0xCollectorAddress")
// ✅ Transaction succeeds
// Returns: 1 (tokenId)
// Event emitted: TrackMinted(0xCollectorAddress, 1, 1)

// Check updated state
totalMinted()
// Returns: 1

remainingSupply()
// Returns: 9999
```

### Example 4: Get Token Metadata
```javascript
// Get metadata for token #1
tokenURI(1)
// Returns: "data:application/json;base64,eyJuYW1lIjoiTW9vbmx..."

// To decode in JavaScript:
// const decoded = atob(base64String.replace('data:application/json;base64,', ''));
// const metadata = JSON.parse(decoded);
```

### Example 5: Batch Mint
```javascript
// Mint 5 tokens at once to save gas
mintBatch("0xCollectorAddress", 5)
// ✅ Mints tokens #2, #3, #4, #5, #6
// Events emitted: TrackMinted × 5

totalMinted()
// Returns: 6
```

### Example 6: Update Supply Cap
```javascript
// Reduce supply cap to create scarcity
setSupplyCap(100)
// ✅ Transaction succeeds (only artist can call)

supplyCap()
// Returns: 100

remainingSupply()
// Returns: 94 (if 6 already minted)
```

### Example 7: Transfer Artist Role
```javascript
// Transfer artist privileges to a multisig wallet
transferArtist("0xMultisigWalletAddress")
// ✅ Transaction succeeds
// Event emitted: ArtistChanged(oldArtist, newArtist)

artist()
// Returns: 0xMultisigWalletAddress
// ⚠️ Original deployer can no longer mint or configure
```

### Example 8: Test Access Control
```javascript
// Try to mint from non-artist account
// Switch MetaMask to different account
mint("0xSomeAddress")
// ❌ Transaction reverts: "MintMusic: caller is not the artist"
```

### Example 9: Test Supply Cap Limit
```javascript
// Try to mint beyond cap
setSupplyCap(5)  // Set cap to 5
// Assume 5 already minted

mint("0xAddress")
// ❌ Transaction reverts: "MintMusic: supply cap reached"
```

### Example 10: Read Complete Metadata
```javascript
getTrackMetadata()
// Returns struct with all fields:
// {
//   audioURI: "ipfs://QmYourAudioHash",
//   trackName: "Moonlight Sonata",
//   artistName: "Digital Beethoven",
//   coverArtURI: "ipfs://QmYourCoverArtHash",
//   description: "A modern reimagining...",
//   genre: "Classical Electronic",
//   releaseYear: 2025,
//   albumName: "Digital Classics Vol. 1"
// }
```

---

## 📦 IPFS Upload Guide

### Option 1: Pinata (Recommended)

#### Setup
1. Go to [Pinata.cloud](https://pinata.cloud)
2. Sign up for free account (1 GB free storage)
3. Get your API keys from Account Settings

#### Upload Audio File
1. Go to "Files" → "Upload"
2. Select your audio file (MP3, WAV, FLAC, etc.)
3. Click "Upload"
4. Copy the CID (Content Identifier)
5. Format as: `ipfs://QmYourAudioCID`

#### Upload Cover Art
1. Upload image file (PNG, JPG recommended)
2. Copy the CID
3. Format as: `ipfs://QmYourCoverArtCID`

#### Using Pinata API (Automated)
```javascript
const FormData = require('form-data');
const axios = require('axios');
const fs = require('fs');

async function uploadToPinata(filePath) {
  const url = 'https://api.pinata.cloud/pinning/pinFileToIPFS';
  const data = new FormData();
  data.append('file', fs.createReadStream(filePath));

  const response = await axios.post(url, data, {
    headers: {
      'pinata_api_key': 'YOUR_API_KEY',
      'pinata_secret_api_key': 'YOUR_SECRET_KEY',
      ...data.getHeaders()
    }
  });

  return `ipfs://${response.data.IpfsHash}`;
}

// Usage
const audioURI = await uploadToPinata('./moonlight-sonata.mp3');
const coverArtURI = await uploadToPinata('./cover-art.jpg');
```

### Option 2: NFT.Storage

1. Go to [NFT.Storage](https://nft.storage)
2. Sign up for free account (unlimited storage!)
3. Upload files via web interface or API
4. Get IPFS CID and format as `ipfs://CID`

### Option 3: Web3.Storage

1. Go to [Web3.Storage](https://web3.storage)
2. Sign up and get API token
3. Use client library to upload files
4. Returns IPFS CID

### Best Practices for IPFS

1. **Use IPFS Protocol**: Always use `ipfs://` prefix, not HTTP gateways
   - ✅ Good: `ipfs://QmHash`
   - ❌ Bad: `https://gateway.pinata.cloud/ipfs/QmHash`

2. **Pin Your Files**: Use pinning services (Pinata, NFT.Storage) to ensure files stay available

3. **File Formats**:
   - Audio: MP3 (best compatibility), WAV, FLAC, OGG
   - Images: PNG (transparency), JPG (photos), WebP (modern)

4. **File Sizes**:
   - Keep audio files reasonable (< 50 MB)
   - Compress images (optimize for web)

5. **Test URIs**: Before deploying, verify files are accessible:
   ```
   https://ipfs.io/ipfs/YOUR_CID
   https://gateway.pinata.cloud/ipfs/YOUR_CID
   ```

---

## 🔒 Security & Testing Recommendations

### Pre-Deployment Security Checklist

✅ **Access Control**
- Verify only artist can mint tokens
- Verify only artist can change supply cap
- Verify only artist can set royalties
- Test artist role transfer works correctly

✅ **Supply Management**
- Test minting fails when cap is reached
- Test cap cannot be set below current minted supply
- Test batch minting respects supply cap

✅ **Royalty Calculations**
- Verify royalty percentage is correct (700 = 7%)
- Test royaltyInfo returns correct amounts for various sale prices
- Verify royalty recipient can be changed

✅ **Metadata**
- Verify tokenURI returns valid base64-encoded JSON
- Test metadata contains all required fields
- Verify optional fields are omitted when empty

✅ **Edge Cases**
- Test minting to zero address (should fail)
- Test setting supply cap to 0 (should fail)
- Test royalty percentage > 10000 (should fail)
- Test transferring artist to zero address (should fail)

### Recommended Unit Tests

```solidity
// Example test cases (using Hardhat or Foundry)

describe("MintMusic", function() {
  
  it("Should deploy with correct initial values", async function() {
    expect(await music.supplyCap()).to.equal(10000);
    expect(await music.totalMinted()).to.equal(0);
    expect(await music.artist()).to.equal(owner.address);
  });

  it("Should mint token and increment counter", async function() {
    await music.mint(collector.address);
    expect(await music.totalMinted()).to.equal(1);
    expect(await music.ownerOf(1)).to.equal(collector.address);
  });

  it("Should fail when non-artist tries to mint", async function() {
    await expect(
      music.connect(nonArtist).mint(collector.address)
    ).to.be.revertedWith("MintMusic: caller is not the artist");
  });

  it("Should calculate royalties correctly", async function() {
    const [receiver, royalty] = await music.royaltyInfo(1, ethers.utils.parseEther("1"));
    expect(royalty).to.equal(ethers.utils.parseEther("0.07")); // 7%
  });

  it("Should fail when minting exceeds supply cap", async function() {
    await music.setSupplyCap(2);
    await music.mint(collector.address);
    await music.mint(collector.address);
    await expect(
      music.mint(collector.address)
    ).to.be.revertedWith("MintMusic: supply cap reached");
  });

  it("Should update supply cap correctly", async function() {
    await music.setSupplyCap(5000);
    expect(await music.supplyCap()).to.equal(5000);
  });

  it("Should transfer artist role", async function() {
    await music.transferArtist(newArtist.address);
    expect(await music.artist()).to.equal(newArtist.address);
    
    // Old artist should no longer be able to mint
    await expect(
      music.connect(owner).mint(collector.address)
    ).to.be.revertedWith("MintMusic: caller is not the artist");
  });

  it("Should return valid tokenURI", async function() {
    await music.mint(collector.address);
    const uri = await music.tokenURI(1);
    expect(uri).to.contain("data:application/json;base64,");
    
    // Decode and parse
    const json = JSON.parse(
      Buffer.from(uri.split(',')[1], 'base64').toString()
    );
    expect(json.name).to.contain("Moonlight Sonata");
    expect(json.audio).to.contain("ipfs://");
  });
});
```

### Gas Optimization Tips

1. **Batch Minting**: Use `mintBatch()` for multiple tokens (saves ~40% gas per token)
2. **Storage**: Metadata is stored on-chain - more expensive but immutable
3. **Supply Cap**: Consider starting with realistic cap (lower = cheaper)

### Production Deployment Checklist

Before mainnet deployment:

- [ ] Audit contract code (consider professional audit for high-value projects)
- [ ] Test on testnet (Moonbase Alpha for Moonbeam)
- [ ] Verify all constructor parameters are correct
- [ ] Upload and pin audio/cover art to IPFS permanently
- [ ] Set appropriate supply cap for your use case
- [ ] Configure royalty recipient (consider multisig)
- [ ] Document contract address and deployment transaction
- [ ] Verify contract on block explorer (Moonscan)
- [ ] Test minting, transfers, and royalty info on testnet
- [ ] Prepare artist wallet (hardware wallet recommended)

### Monitoring & Maintenance

After deployment:
- Monitor IPFS files remain accessible
- Track total minted vs supply cap
- Monitor royalty payments on marketplaces
- Keep artist wallet secure (consider multisig for high-value contracts)
- Document all contract interactions

---

## 🎯 Quick Start Summary

1. **Upload to IPFS**: Audio file + cover art → get IPFS CIDs
2. **Open Remix**: Copy contract code, compile with Solidity 0.8.20+
3. **Deploy**: Fill constructor with metadata, deploy to Moonbeam/Moonbase
4. **Configure**: Set royalty info (7% to artist wallet)
5. **Mint**: Call `mint(collectorAddress)` to create tokens
6. **Test**: Call `tokenURI(1)` to see metadata
7. **List**: Use contract address on NFT marketplaces

## 📚 Additional Resources

- [ERC-721 Standard](https://eips.ethereum.org/EIPS/eip-721)
- [EIP-2981 Royalties](https://eips.ethereum.org/EIPS/eip-2981)
- [OpenZeppelin Docs](https://docs.openzeppelin.com/contracts/4.x/)
- [Remix IDE Docs](https://remix-ide.readthedocs.io/)
- [Moonbeam Docs](https://docs.moonbeam.network/)
- [IPFS Best Practices](https://docs.ipfs.tech/concepts/best-practices/)

---

## 🆘 Troubleshooting

**Problem**: "Source file requires different compiler version"
- **Solution**: Set Solidity compiler to 0.8.20 or higher

**Problem**: "Imports not found"
- **Solution**: Remix auto-imports from GitHub - ensure you're online

**Problem**: "Transaction reverts without reason"
- **Solution**: Check you're calling from artist address (view `artist()` function)

**Problem**: "Out of gas"
- **Solution**: Increase gas limit in MetaMask (try 500,000 for deployment)

**Problem**: "IPFS files not loading"
- **Solution**: Check file is pinned, try multiple IPFS gateways

**Problem**: "Royalties not showing on marketplace"
- **Solution**: Ensure marketplace supports EIP-2981, verify with `royaltyInfo()`

---

**Contract Version**: 1.0.0  
**Solidity Version**: ^0.8.20  
**OpenZeppelin Version**: 5.x  
**License**: MIT
