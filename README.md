# PrivaProof: Privacy-Preserving Identity Verification using Blockchain

This repository contains the implementation and report for the project:

**"PrivaProof: Anonymous and yet verifiable identity"**
(Submitted as part of M.Tech – Blockchain Technologies)

Overview

PrivaProof is a decentralized identity verification system that enables users to prove identity-related attributes (such as age or license validity) **without revealing personal information**.

The system leverages:

* Blockchain (Ethereum-based)
* Zero-Knowledge Proofs (zk-SNARKs)
* Smart Contracts (Solidity)

This ensures **privacy, security, and verifiability** in digital identity systems.

---

 Key Features

 Privacy-preserving identity verification
 Zero-Knowledge Proof generation (zk-SNARKs)
 Smart contract-based validation
 MetaMask wallet integration
 Decentralized architecture (no raw data stored on-chain)
 Real-time verification with low latency

---

Tech Stack
Frontend

* React.js
* Tailwind CSS

Blockchain & Backend

* Solidity (Smart Contracts)
* Hardhat (Development & testing)
* Ethereum (Local test network)

Cryptography

* Circom
* SnarkJS

Others

* MetaMask (wallet integration)
* Optional: IPFS (decentralized storage)

---

Project Structure

* `contracts/` – Solidity smart contracts
* `scripts/` – Deployment scripts
* `src/` – Frontend application (React)
* `ignition/` – Hardhat deployment configs
* `test/` – Smart contract tests
* `cache/`, `artifacts/` – Build files
* `node_modules/` – Dependencies
* `supabase/` – Backend/storage integration (if used)

---

How It Works

According to the project design :

1. **Credential Input**

   * User imports identity data (e.g., age, license)

2. **Proof Generation**

   * zk-SNARKs generate proofs without exposing data

3. **Smart Contract Verification**

   * Solidity contract verifies proof on blockchain

4. **Result**

   * Verifier confirms validity without accessing sensitive data

---

Workflow

* Upload document → Generate hash
* Generate zk-proof → Submit proof
* Smart contract verifies → Returns result

As shown in the system architecture diagram (page 8), the system separates:

* Proof generation
* Verification
* Storage
  for better modularity and privacy.

---




