// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title CarbonCredit
 * @dev ERC-1155 Multi-Token Contract for Carbon Credits
 * @notice Manages the minting, transfer, and retirement of carbon credits
 */
contract CarbonCredit is ERC1155, AccessControl, Pausable {
    using Counters for Counters.Counter;

    // Roles
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    // State variables
    Counters.Counter private _tokenIds;
    
    // Token metadata mapping (tokenId => IPFS hash)
    mapping(uint256 => string) private _tokenMetadata;
    
    // Retirement tracking
    mapping(uint256 => uint256) private _retiredAmounts;
    
    // Project tracking
    mapping(uint256 => string) private _projectIds;
    mapping(string => uint256) private _projectTokenIds;

    // Events
    event CreditsMinted(
        address indexed to,
        uint256 indexed tokenId,
        uint256 amount,
        string projectId,
        string metadata
    );
    
    event CreditsRetired(
        address indexed owner,
        uint256 indexed tokenId,
        uint256 amount,
        string reason
    );
    
    event MetadataUpdated(
        uint256 indexed tokenId,
        string newMetadata
    );

    // Custom errors
    error InsufficientBalance(uint256 tokenId, uint256 requested, uint256 available);
    error TokenDoesNotExist(uint256 tokenId);
    error AlreadyRetired(uint256 tokenId, uint256 amount);
    error InvalidAmount();

    constructor() ERC1155("https://gateway.pinata.cloud/ipfs/{id}") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }

    /**
     * @dev Mint new carbon credits
     * @param to The address to mint credits to
     * @param projectId The project identifier
     * @param amount The amount of credits to mint
     * @param metadata IPFS hash containing credit metadata
     */
    function mint(
        address to,
        string memory projectId,
        uint256 amount,
        string memory metadata
    ) external onlyRole(MINTER_ROLE) whenNotPaused {
        if (amount == 0) revert InvalidAmount();
        
        uint256 tokenId;
        
        // Check if project already has a token
        if (_projectTokenIds[projectId] != 0) {
            tokenId = _projectTokenIds[projectId];
        } else {
            // Create new token for this project
            _tokenIds.increment();
            tokenId = _tokenIds.current();
            _projectTokenIds[projectId] = tokenId;
            _projectIds[tokenId] = projectId;
        }
        
        _mint(to, tokenId, amount, "");
        _tokenMetadata[tokenId] = metadata;
        
        emit CreditsMinted(to, tokenId, amount, projectId, metadata);
    }

    /**
     * @dev Transfer credits with validation
     */
    function safeTransferFrom(
        address from,
        address to,
        uint256 tokenId,
        uint256 amount,
        bytes memory data
    ) public override whenNotPaused {
        uint256 balance = balanceOf(from, tokenId);
        if (balance < amount) {
            revert InsufficientBalance(tokenId, amount, balance);
        }
        
        super.safeTransferFrom(from, to, tokenId, amount, data);
    }

    /**
     * @dev Batch transfer credits
     */
    function safeBatchTransferFrom(
        address from,
        address to,
        uint256[] memory tokenIds,
        uint256[] memory amounts,
        bytes memory data
    ) public override whenNotPaused {
        for (uint256 i = 0; i < tokenIds.length; i++) {
            uint256 balance = balanceOf(from, tokenIds[i]);
            if (balance < amounts[i]) {
                revert InsufficientBalance(tokenIds[i], amounts[i], balance);
            }
        }
        
        super.safeBatchTransferFrom(from, to, tokenIds, amounts, data);
    }

    /**
     * @dev Retire carbon credits permanently
     * @param tokenId The token ID to retire
     * @param amount The amount to retire
     * @param reason The reason for retirement
     */
    function retire(
        uint256 tokenId,
        uint256 amount,
        string memory reason
    ) external whenNotPaused {
        uint256 balance = balanceOf(msg.sender, tokenId);
        if (balance < amount) {
            revert InsufficientBalance(tokenId, amount, balance);
        }
        
        if (amount == 0) revert InvalidAmount();
        
        // Burn the credits
        _burn(msg.sender, tokenId, amount);
        
        // Track retirement
        _retiredAmounts[tokenId] += amount;
        
        emit CreditsRetired(msg.sender, tokenId, amount, reason);
    }

    /**
     * @dev Get token metadata URI
     */
    function uri(uint256 tokenId) public view override returns (string memory) {
        if (!_exists(tokenId)) {
            revert TokenDoesNotExist(tokenId);
        }
        
        return string(abi.encodePacked(
            "https://gateway.pinata.cloud/ipfs/",
            _tokenMetadata[tokenId]
        ));
    }

    /**
     * @dev Get project ID for a token
     */
    function getProjectId(uint256 tokenId) external view returns (string memory) {
        return _projectIds[tokenId];
    }

    /**
     * @dev Get token ID for a project
     */
    function getTokenId(string memory projectId) external view returns (uint256) {
        return _projectTokenIds[projectId];
    }

    /**
     * @dev Get retired amount for a token
     */
    function getRetiredAmount(uint256 tokenId) external view returns (uint256) {
        return _retiredAmounts[tokenId];
    }

    /**
     * @dev Get total supply for a token
     */
    function totalSupply(uint256 tokenId) external view returns (uint256) {
        return _totalSupply[tokenId];
    }

    /**
     * @dev Update token metadata (admin only)
     */
    function updateMetadata(
        uint256 tokenId,
        string memory newMetadata
    ) external onlyRole(ADMIN_ROLE) {
        if (!_exists(tokenId)) {
            revert TokenDoesNotExist(tokenId);
        }
        
        _tokenMetadata[tokenId] = newMetadata;
        emit MetadataUpdated(tokenId, newMetadata);
    }

    /**
     * @dev Pause contract (admin only)
     */
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause contract (admin only)
     */
    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }

    /**
     * @dev Check if token exists
     */
    function _exists(uint256 tokenId) internal view returns (bool) {
        return _projectTokenIds[_projectIds[tokenId]] != 0;
    }

    /**
     * @dev Override supportsInterface to include AccessControl
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC1155, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}