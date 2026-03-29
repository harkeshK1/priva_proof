// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract IdentityVerification is Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    
    struct Identity {
        string name;
        string documentHash; // Hash of the document for privacy
        uint256 verificationTimestamp;
        bool verified;
        bool revoked;
    }

    mapping(address => Identity) public identities;
    mapping(string => bool) public usedDocuments; // Prevent document reuse
    Counters.Counter private _verifiedCount;

    event IdentityVerified(address indexed user, string documentHash, uint256 timestamp);
    event IdentityRevoked(address indexed user, uint256 timestamp);
    event IdentityUpdated(address indexed user, string documentHash, uint256 timestamp);
    event ContractInitialized(address indexed owner, uint256 timestamp);

    constructor() {
        emit ContractInitialized(msg.sender, block.timestamp);
    }

    modifier notVerified(address _user) {
        require(!identities[_user].verified || identities[_user].revoked, "Identity already verified");
        _;
    }

    modifier onlyVerified(address _user) {
        require(identities[_user].verified && !identities[_user].revoked, "Identity not verified");
        _;
    }

    function verifyIdentity(string memory _name, string memory _documentHash) 
        public 
        notVerified(msg.sender) 
        nonReentrant 
    {
        require(bytes(_name).length > 0 && bytes(_name).length <= 100, "Invalid name length");
        require(bytes(_documentHash).length == 66, "Invalid document hash format"); // 0x + 64 hex chars
        require(!usedDocuments[_documentHash], "Document already used");

        identities[msg.sender] = Identity({
            name: _name,
            documentHash: _documentHash,
            verificationTimestamp: block.timestamp,
            verified: true,
            revoked: false
        });

        usedDocuments[_documentHash] = true;
        _verifiedCount.increment();

        emit IdentityVerified(msg.sender, _documentHash, block.timestamp);
    }

    function revokeIdentity(address _user) 
        public 
        onlyOwner 
        onlyVerified(_user) 
        nonReentrant 
    {
        require(_user != address(0), "Invalid address");
        identities[_user].revoked = true;
        _verifiedCount.decrement();
        emit IdentityRevoked(_user, block.timestamp);
    }

    function updateIdentity(string memory _name, string memory _newDocumentHash) 
        public 
        onlyVerified(msg.sender) 
        nonReentrant 
    {
        require(bytes(_name).length > 0 && bytes(_name).length <= 100, "Invalid name length");
        require(bytes(_newDocumentHash).length == 66, "Invalid document hash format");
        require(!usedDocuments[_newDocumentHash], "Document already used");

        string memory oldDocumentHash = identities[msg.sender].documentHash;
        usedDocuments[oldDocumentHash] = false;
        usedDocuments[_newDocumentHash] = true;

        identities[msg.sender].name = _name;
        identities[msg.sender].documentHash = _newDocumentHash;
        identities[msg.sender].verificationTimestamp = block.timestamp;

        emit IdentityUpdated(msg.sender, _newDocumentHash, block.timestamp);
    }

    function getIdentity(address _user) 
        public 
        view 
        returns (
            string memory name,
            string memory documentHash,
            uint256 verificationTimestamp,
            bool verified,
            bool revoked
        ) 
    {
        require(_user != address(0), "Invalid address");
        Identity memory identity = identities[_user];
        return (
            identity.name,
            identity.documentHash,
            identity.verificationTimestamp,
            identity.verified,
            identity.revoked
        );
    }

    function getVerifiedCount() public view returns (uint256) {
        return _verifiedCount.current();
    }
} 