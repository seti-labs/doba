# MintMusic Contract - Quick Reference

## 🎯 Constructor Parameters for Remix

When deploying in Remix, fill in these parameters:

```
_TRACKNAME:      "Your Track Name"
_ARTISTNAME:     "Your Artist Name"
_AUDIOURI:       "ipfs://QmYourAudioFileHash"
_COVERARTURI:    "ipfs://QmYourCoverArtHash"
_DESCRIPTION:    "Track description here"
_GENRE:          "Electronic"
_RELEASEYEAR:    2025
_ALBUMNAME:      "Album Name"
```

**Example for Testing:**
```
_TRACKNAME:      "Moonlight Dreams"
_ARTISTNAME:     "DJ Crypto"
_AUDIOURI:       "ipfs://QmTest123"
_COVERARTURI:    "ipfs://QmTest456"
_DESCRIPTION:    "Chill electronic vibes"
_GENRE:          "Chillwave"
_RELEASEYEAR:    2025
_ALBUMNAME:      "Night Sessions"
```

## 📋 Post-Deployment Checklist

After deploying, run these commands in order:

### 1. Verify Deployment
```javascript
artist()           // Should return your wallet address
supplyCap()        // Should return 10000
totalMinted()      // Should return 0
```

### 2. Set Royalties (7%)
```javascript
setRoyaltyInfo("0xYourArtistWallet", 700)
```

### 3. Test Royalty Calculation
```javascript
royaltyInfo(1, 1000000000000000000)
// Should return ~70000000000000000 (7% of 1 ETH)
```

### 4. Mint First Token
```javascript
mint("0xCollectorAddress")
```

### 5. Verify Token
```javascript
tokenURI(1)        // Should return base64 JSON
ownerOf(1)         // Should return collector address
totalMinted()      // Should return 1
```

## 🔧 Common Functions

### Artist-Only Functions
| Function | Parameters | Description |
|----------|------------|-------------|
| `mint` | `address to` | Mint single token |
| `mintBatch` | `address to, uint256 quantity` | Mint multiple tokens |
| `setSupplyCap` | `uint256 newCap` | Change max supply |
| `setRoyaltyInfo` | `address recipient, uint96 feeNumerator` | Set royalties |
| `transferArtist` | `address newArtist` | Transfer artist role |
| `updateMetadata` | `string audioURI, ...` | Update metadata |

### View Functions (Anyone Can Call)
| Function | Returns | Description |
|----------|---------|-------------|
| `artist()` | `address` | Current artist address |
| `supplyCap()` | `uint256` | Maximum supply |
| `totalMinted()` | `uint256` | Total tokens minted |
| `remainingSupply()` | `uint256` | Tokens left to mint |
| `tokenURI(uint256 id)` | `string` | Token metadata |
| `royaltyInfo(uint256 id, uint256 price)` | `address, uint256` | Royalty details |
| `getTrackMetadata()` | `TrackMetadata` | All track info |

## 💡 Royalty Calculator

Calculate royalties for different percentages:

| Percentage | Basis Points | Example on 1 ETH Sale |
|------------|--------------|----------------------|
| 2.5% | 250 | 0.025 ETH |
| 5% | 500 | 0.05 ETH |
| 7% | 700 | 0.07 ETH |
| 10% | 1000 | 0.10 ETH |
| 15% | 1500 | 0.15 ETH |

Formula: `royaltyAmount = (salePrice * basisPoints) / 10000`

## 🚨 Common Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "caller is not the artist" | Wrong account | Switch to artist wallet |
| "supply cap reached" | All tokens minted | Increase cap with `setSupplyCap` |
| "cap below minted supply" | Trying to lower cap too much | Set cap >= totalMinted |
| "royalty too high" | Fee > 100% | Use basis points 0-10000 |
| "mint to zero address" | Invalid recipient | Use valid address |

## 📊 Example Test Sequence

```javascript
// 1. Deploy contract with metadata
// 2. Verify initial state
artist()              // 0xYourAddress
supplyCap()           // 10000
totalMinted()         // 0

// 3. Configure royalties
setRoyaltyInfo("0xRoyaltyRecipient", 700)  // 7%

// 4. Mint tokens
mint("0xCollector1")
mint("0xCollector2")
mintBatch("0xCollector3", 3)

// 5. Verify minting
totalMinted()         // 5
remainingSupply()     // 9995

// 6. Check metadata
tokenURI(1)           // Returns base64 JSON
getTrackMetadata()    // Returns full metadata struct

// 7. Test royalties
royaltyInfo(1, 1000000000000000000)
// Returns: (0xRoyaltyRecipient, 70000000000000000)

// 8. (Optional) Adjust supply cap
setSupplyCap(100)     // Create scarcity
remainingSupply()     // 95

// 9. (Optional) Transfer artist role
transferArtist("0xNewArtist")
artist()              // 0xNewArtist
```

## 🔗 Integration with Moonbeam

### Network Details

**Moonbeam (Mainnet)**
- RPC: `wss://wss.api.moonbeam.network`
- Chain ID: 1284
- Currency: GLMR
- Explorer: https://moonscan.io

**Moonbase Alpha (Testnet)**
- RPC: `wss://wss.api.moonbase.moonbeam.network`
- Chain ID: 1287
- Currency: DEV
- Explorer: https://moonbase.moonscan.io
- Faucet: https://faucet.moonbeam.network

### MetaMask Setup for Moonbeam

1. Open MetaMask
2. Networks → Add Network
3. Enter details above
4. Save and switch to Moonbeam

### Verifying Contract on Moonscan

After deployment:
1. Go to Moonscan
2. Search your contract address
3. Click "Verify & Publish"
4. Select "Solidity (Single File)"
5. Compiler: 0.8.20
6. Optimization: Yes, 200 runs
7. Paste flattened contract
8. Submit

## 🎨 Metadata Standards

Your tokenURI returns JSON matching OpenSea standards:

```json
{
  "name": "Track Name #1",
  "description": "Track description",
  "image": "ipfs://CoverArtHash",
  "audio": "ipfs://AudioFileHash",
  "attributes": [
    {"trait_type": "Artist", "value": "Artist Name"},
    {"trait_type": "Genre", "value": "Electronic"},
    {"trait_type": "Release Year", "value": "2025"},
    {"trait_type": "Album", "value": "Album Name"},
    {"trait_type": "Edition", "value": "1 of 10000"}
  ]
}
```

This works with:
- ✅ OpenSea
- ✅ Rarible
- ✅ Foundation
- ✅ LooksRare
- ✅ Any ERC-721 compatible marketplace

## 🛡️ Security Best Practices

1. **Use Hardware Wallet**: Store artist wallet keys on hardware device
2. **Multisig Artist**: Consider using Gnosis Safe as artist address
3. **Test First**: Always deploy to testnet first
4. **Verify Contract**: Verify source code on block explorer
5. **Pin IPFS Files**: Use paid Pinata plan or multiple pinning services
6. **Document Everything**: Keep deployment addresses and transactions
7. **Gradual Rollout**: Mint small batches first, test marketplace integration
8. **Monitor Supply**: Track minting progress vs cap
9. **Backup Metadata**: Keep local copies of all metadata
10. **Regular Checks**: Verify IPFS files remain accessible

## 📞 Support & Resources

- **Remix Issues**: https://github.com/ethereum/remix-project/issues
- **OpenZeppelin Forum**: https://forum.openzeppelin.com/
- **Moonbeam Discord**: https://discord.gg/moonbeam
- **IPFS Help**: https://discuss.ipfs.tech/

---

**Remember**: 
- Artist role = all privileges (mint, configure, transfer)
- Supply cap cannot go below already minted amount
- Royalties are percentages × 100 (700 = 7%)
- IPFS URIs use `ipfs://` prefix, not `https://`
- Test everything on testnet first!
