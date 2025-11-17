// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title MintMusic
 * @dev ERC-721 NFT contract for music track collectibles with EIP-2981 royalties.
 *
 * Features:
 * - Mints multiple copies of a music track up to a configurable supply cap
 * - Implements EIP-2981 for marketplace royalty standards
 * - Stores metadata on-chain and returns base64-encoded JSON via tokenURI
 * - Artist-controlled minting, royalty configuration, and supply management
 * - Secure access control with artist role transferability
 *
 * Security considerations:
 * - Only artist can mint, change cap, and configure royalties
 * - Supply cap prevents unlimited minting
 * - Royalty percentage validated (0-10000 basis points = 0-100%)
 * - Uses OpenZeppelin battle-tested implementations
 */
contract MintMusic is ERC721, ERC2981, Ownable {
    using Strings for uint256;

    // ============ State Variables ============

    uint256 private _nextTokenId;

    /// @notice Maximum number of tokens that can be minted
    uint256 public supplyCap;

    /// @notice Total number of tokens minted so far
    uint256 public totalMinted;

    /// @notice Address of the artist (has minting and configuration rights)
    address public artist;

    /// @notice Metadata for the music track (shared across all token copies)
    struct TrackMetadata {
        string audioURI; // IPFS URI for the audio file (required)
        string trackName; // Name of the track (required)
        string artistName; // Name of the artist (required)
        string coverArtURI; // IPFS URI for cover art (optional)
        string description; // Track description (optional)
        string genre; // Music genre (optional)
        uint16 releaseYear; // Year of release (optional, 0 = not set)
        string albumName; // Album name (optional)
    }

    TrackMetadata public trackMetadata;

    // ============ Events ============

    event TrackMinted(
        address indexed to,
        uint256 indexed tokenId,
        uint256 totalMinted
    );
    event RoyaltyUpdated(address indexed recipient, uint96 feeNumerator);
    event SupplyCapUpdated(uint256 oldCap, uint256 newCap);
    event ArtistChanged(address indexed oldArtist, address indexed newArtist);

    // ============ Modifiers ============

    /**
     * @dev Restricts function access to only the artist
     */
    modifier onlyArtist() {
        require(msg.sender == artist, "MintMusic: caller is not the artist");
        _;
    }

    // ============ Constructor ============

    /**
     * @dev Initializes the music NFT contract with track metadata and default settings
     * @param _trackName Name of the music track
     * @param _artistName Name of the artist
     * @param _audioURI IPFS URI for the audio file
     * @param _coverArtURI IPFS URI for cover art (can be empty)
     * @param _description Track description (can be empty)
     * @param _genre Music genre (can be empty)
     * @param _releaseYear Release year (0 if not applicable)
     * @param _albumName Album name (can be empty)
     */
    constructor(
        string memory _trackName,
        string memory _artistName,
        string memory _audioURI,
        string memory _coverArtURI,
        string memory _description,
        string memory _genre,
        uint16 _releaseYear,
        string memory _albumName
    ) ERC721(_trackName, "MUSIC") Ownable(msg.sender) {
        require(bytes(_trackName).length > 0, "MintMusic: track name required");
        require(
            bytes(_artistName).length > 0,
            "MintMusic: artist name required"
        );
        require(bytes(_audioURI).length > 0, "MintMusic: audio URI required");

        // Set deployer as initial artist
        artist = msg.sender;

        // Initialize metadata
        trackMetadata = TrackMetadata({
            audioURI: _audioURI,
            trackName: _trackName,
            artistName: _artistName,
            coverArtURI: _coverArtURI,
            description: _description,
            genre: _genre,
            releaseYear: _releaseYear,
            albumName: _albumName
        });

        // Set default supply cap (10,000 copies)
        supplyCap = 10000;

        // Set default royalty to 7% (700 basis points out of 10,000)
        _setDefaultRoyalty(msg.sender, 700);

        emit ArtistChanged(address(0), msg.sender);
    }

    // ============ Minting Functions ============

    /**
     * @dev Mints a new token copy to the specified address
     * @param to Address that will receive the minted token
     * @return tokenId The ID of the newly minted token
     *
     * Security:
     * - Only artist can mint
     * - Cannot exceed supply cap
     * - Token ID starts from 1 (not 0) for better UX
     */
    function mint(address to) external onlyArtist returns (uint256) {
        require(to != address(0), "MintMusic: mint to zero address");
        require(totalMinted < supplyCap, "MintMusic: supply cap reached");

        uint256 newTokenId = ++_nextTokenId;

        totalMinted++;

        _safeMint(to, newTokenId);

        emit TrackMinted(to, newTokenId, totalMinted);

        return newTokenId;
    }

    /**
     * @dev Batch mints multiple token copies to the specified address
     * @param to Address that will receive the minted tokens
     * @param quantity Number of tokens to mint
     *
     * Gas optimization: Mints multiple tokens in one transaction
     */
    function mintBatch(address to, uint256 quantity) external onlyArtist {
        require(to != address(0), "MintMusic: mint to zero address");
        require(quantity > 0, "MintMusic: quantity must be positive");
        require(
            totalMinted + quantity <= supplyCap,
            "MintMusic: exceeds supply cap"
        );

        for (uint256 i = 0; i < quantity; i++) {
            uint256 newTokenId = ++_nextTokenId;
            totalMinted++;
            _safeMint(to, newTokenId);
            emit TrackMinted(to, newTokenId, totalMinted);
        }
    }

    // ============ Metadata Functions ============

    /**
     * @dev Returns the token URI with base64-encoded JSON metadata
     * @param tokenId The token ID to get metadata for
     * @return Base64-encoded data URI containing JSON metadata
     *
     * The returned JSON follows OpenSea metadata standards and includes:
     * - name: Track name with edition number
     * - description: Track description
     * - image: Cover art IPFS URI
     * - audio: Audio file IPFS URI
     * - attributes: Genre, artist, year, album (if provided)
     */
    function tokenURI(
        uint256 tokenId
    ) public view virtual override returns (string memory) {
        _requireOwned(tokenId);

        // Build JSON attributes array (only include non-empty optional fields)
        string memory attributes = string(
            abi.encodePacked(
                "[",
                '{"trait_type":"Artist","value":"',
                trackMetadata.artistName,
                '"}',
                bytes(trackMetadata.genre).length > 0
                    ? string(
                        abi.encodePacked(
                            ',{"trait_type":"Genre","value":"',
                            trackMetadata.genre,
                            '"}'
                        )
                    )
                    : "",
                trackMetadata.releaseYear > 0
                    ? string(
                        abi.encodePacked(
                            ',{"trait_type":"Release Year","value":"',
                            uint256(trackMetadata.releaseYear).toString(),
                            '"}'
                        )
                    )
                    : "",
                bytes(trackMetadata.albumName).length > 0
                    ? string(
                        abi.encodePacked(
                            ',{"trait_type":"Album","value":"',
                            trackMetadata.albumName,
                            '"}'
                        )
                    )
                    : "",
                ',{"trait_type":"Edition","value":"',
                tokenId.toString(),
                " of ",
                supplyCap.toString(),
                '"}',
                "]"
            )
        );

        // Build complete JSON metadata
        string memory json = string(
            abi.encodePacked(
                "{",
                '"name":"',
                trackMetadata.trackName,
                " #",
                tokenId.toString(),
                '",',
                bytes(trackMetadata.description).length > 0
                    ? string(
                        abi.encodePacked(
                            '"description":"',
                            trackMetadata.description,
                            '",'
                        )
                    )
                    : "",
                bytes(trackMetadata.coverArtURI).length > 0
                    ? string(
                        abi.encodePacked(
                            '"image":"',
                            trackMetadata.coverArtURI,
                            '",'
                        )
                    )
                    : "",
                '"audio":"',
                trackMetadata.audioURI,
                '",',
                '"attributes":',
                attributes,
                "}"
            )
        );

        // Encode to base64 and return as data URI
        string memory base64Json = Base64.encode(bytes(json));
        return
            string(
                abi.encodePacked("data:application/json;base64,", base64Json)
            );
    }

    /**
     * @dev Updates the track metadata (only artist can call)
     * @param _audioURI New audio URI
     * @param _coverArtURI New cover art URI
     * @param _description New description
     * @param _genre New genre
     * @param _releaseYear New release year
     * @param _albumName New album name
     *
     * Note: Track name and artist name cannot be changed after deployment
     */
    function updateMetadata(
        string memory _audioURI,
        string memory _coverArtURI,
        string memory _description,
        string memory _genre,
        uint16 _releaseYear,
        string memory _albumName
    ) external onlyArtist {
        require(bytes(_audioURI).length > 0, "MintMusic: audio URI required");

        trackMetadata.audioURI = _audioURI;
        trackMetadata.coverArtURI = _coverArtURI;
        trackMetadata.description = _description;
        trackMetadata.genre = _genre;
        trackMetadata.releaseYear = _releaseYear;
        trackMetadata.albumName = _albumName;
    }

    // ============ Supply Management ============

    /**
     * @dev Updates the supply cap (only artist can call)
     * @param newCap New maximum supply
     *
     * Security:
     * - New cap must be >= total already minted (can't reduce below current supply)
     * - New cap must be > 0
     * - Allows artist to increase or carefully decrease cap
     */
    function setSupplyCap(uint256 newCap) external onlyArtist {
        require(newCap > 0, "MintMusic: cap must be positive");
        require(newCap >= totalMinted, "MintMusic: cap below minted supply");

        uint256 oldCap = supplyCap;
        supplyCap = newCap;

        emit SupplyCapUpdated(oldCap, newCap);
    }

    // ============ Royalty Management (EIP-2981) ============

    /**
     * @dev Sets the royalty information for all tokens
     * @param recipient Address to receive royalties
     * @param feeNumerator Royalty percentage in basis points (e.g., 700 = 7%)
     *
     * Security:
     * - Only artist can set royalties
     * - Fee numerator validated by OpenZeppelin (max 10000 = 100%)
     * - Recipient can be different from artist (e.g., DAO, splits contract)
     */
    function setRoyaltyInfo(
        address recipient,
        uint96 feeNumerator
    ) external onlyArtist {
        require(recipient != address(0), "MintMusic: invalid recipient");
        require(
            feeNumerator <= 10000,
            "MintMusic: royalty too high (max 100%)"
        );

        _setDefaultRoyalty(recipient, feeNumerator);

        emit RoyaltyUpdated(recipient, feeNumerator);
    }

    /**
     * @dev Returns royalty information for a given sale price (EIP-2981)
     * @param tokenId Token ID being sold
     * @param salePrice Sale price in wei
     * @return receiver Address to receive royalties
     * @return royaltyAmount Amount of royalty in wei
     */
    function royaltyInfo(
        uint256 tokenId,
        uint256 salePrice
    )
        public
        view
        virtual
        override
        returns (address receiver, uint256 royaltyAmount)
    {
        return super.royaltyInfo(tokenId, salePrice);
    }

    // ============ Artist Management ============

    /**
     * @dev Transfers artist role to a new address (only current artist can call)
     * @param newArtist Address of the new artist
     *
     * Security:
     * - Use carefully - artist role has significant privileges
     * - Consider using a multisig wallet as artist
     * - Once transferred, previous artist loses all privileges
     */
    function transferArtist(address newArtist) external onlyArtist {
        require(newArtist != address(0), "MintMusic: invalid artist address");
        require(newArtist != artist, "MintMusic: already the artist");

        address oldArtist = artist;
        artist = newArtist;

        emit ArtistChanged(oldArtist, newArtist);
    }

    // ============ View Functions ============

    /**
     * @dev Returns remaining tokens that can be minted
     */
    function remainingSupply() external view returns (uint256) {
        return supplyCap - totalMinted;
    }

    /**
     * @dev Returns complete track metadata
     */
    function getTrackMetadata() external view returns (TrackMetadata memory) {
        return trackMetadata;
    }

    // ============ Interface Support ============

    /**
     * @dev Returns true if contract supports the interface
     * Supports: ERC721, ERC2981, ERC165
     */
    function supportsInterface(
        bytes4 interfaceId
    ) public view virtual override(ERC721, ERC2981) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
