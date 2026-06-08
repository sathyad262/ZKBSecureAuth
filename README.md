# ZKBSecureAuth - Zero Knowledge Blockchain Secure Authentication

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/Frontend-React%2019-cyan)
![Node](https://img.shields.io/badge/Backend-Express.js-green)
![Solidity](https://img.shields.io/badge/Blockchain-Solidity-lightgrey)
![ZKP](https://img.shields.io/badge/Cryptography-zk--SNARKs-purple)

**ZKBSecureAuth** is a next-generation, highly secure authentication system that leverages **Zero-Knowledge Proofs (zk-SNARKs)** and **Blockchain Smart Contracts** to verify user identities without ever transmitting, sharing, or storing sensitive cryptographic secrets on a central server. 

## 🌟 Core Features

- **True Passwordless Identity**: Authentication is handled purely through client-side mathematical proof generation (Groth16 zk-SNARKs).
- **Zero-Knowledge Security**: The server and the blockchain only store public cryptographic commitments. Private keys never leave the user's local environment.
- **Adaptive Risk Engine**: Context-aware security that analyzes login history, IP address, and geolocation. It dynamically enforces step-up authentication (like OTP) only when anomalies or high-risk activities are detected.
- **Blockchain Immutable Registry**: Utilizes EVM-compatible smart contracts as an immutable, transparent, and tamper-proof registry for public identity keys.
- **Secure Node Recovery**: Mnemonic seed phrase generation allows users to recover their cryptographic identities securely offline.

---

## 🏗️ System Architecture

The ecosystem is designed with extreme modularity in mind, comprising four distinct operational layers:

1. **`frontend/` (The Client Node)**: A React Single Page Application built with Vite, TailwindCSS, and Framer Motion. It handles the UI state and securely executes heavy in-browser WebAssembly (Wasm) logic to generate Groth16 cryptographic proofs.
2. **`backend/` (The Verification Hub)**: A Node.js/Express REST API that acts as the orchestration layer. It interfaces with the blockchain to verify proofs, evaluates heuristics via the adaptive risk engine, and handles session orchestration.
3. **`blockchain/` (The Immutable Ledger)**: A Hardhat development environment containing Solidity smart contracts (`ZKPass.sol` and `Verifier.sol`). These contracts securely anchor public key commitments and perform on-chain proof verification.
4. **`zkp/` (The Cryptographic Core)**: The underlying mathematical circuits written in Circom. It utilizes the highly efficient Poseidon hash function to constrain private-to-public key mappings securely.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn
- Hardhat (for local blockchain development)

### 1. Installation

Clone the repository and install dependencies across all modules:

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install

# Blockchain
cd ../blockchain && npm install

# ZKP
cd ../zkp && npm install
```

### 2. Local Blockchain & Smart Contracts

Start a local Hardhat node:
```bash
cd blockchain
npx hardhat node
```

In a separate terminal, deploy the required smart contracts to your local node:
```bash
cd blockchain
npx hardhat run scripts/deploy.ts --network localhost
```
*(Make sure to update the `CONTRACT_ADDRESS` in your `backend/.env` file with the newly deployed address!)*

### 3. Run the Backend Server

```bash
cd backend
npm run dev
```
The Express server will initialize on `http://localhost:3001`.

### 4. Run the Frontend Client

```bash
cd frontend
npm run dev
```
The React frontend will be accessible at `http://localhost:5173`.

---

## 🔐 The Cryptographic Workflow

ZKBSecureAuth fundamentally re-engineers the authentication handshake:

1. **Identity Creation (Registration)**: 
   - A user provides a Unique Identifier (UID). 
   - A private key is deterministically derived from the UID and a secret system salt entirely on the client.
   - The private key is hashed using the mathematically robust **Poseidon Hash Function** to generate a public commitment (`publicKey`).
   - The `publicKey` is submitted and anchored to the blockchain registry.

2. **Protocol Initialization (Login)**:
   - The user inputs their UID.
   - The frontend generates a zk-SNARK proof using `snarkjs` and the compiled Wasm circuit, proving beyond mathematical doubt that it knows the underlying `privateKey` that hashes to the registered `publicKey`.
   - The backend routes the generated proof to the `Verifier.sol` smart contract.
   - If the mathematical constraints hold true, the contract returns `true`, and the user is authenticated. At no point is the private key exposed to the network or the server!

---

## 🛡️ Security Considerations

- **Client-Side Derivation**: Private keys are mathematically derived at runtime on the client and are never sent over the network.
- **Adaptive Anomalies**: If a user logs in from a suspicious environment (e.g., a foreign IP), the backend automatically traps the authentication flow and requests supplementary verification layers to mitigate compromised devices.
- **Smart Contract Audits**: Note that for production environments, all ZKP and Verifier contracts must undergo rigorous independent security auditing.

---

## 📄 License

This project is licensed under the MIT License.
