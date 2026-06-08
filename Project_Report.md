# Project Report: ZKBSecureAuth - Zero Knowledge Blockchain Secure Authentication

---

## Cover Page

**Project Title:** ZKBSecureAuth - Zero Knowledge Blockchain Secure Authentication
**Developed By:** ZKBSecureAuth Team
**Date:** June 2026

---

## Certificate

This is to certify that the project entitled "ZKBSecureAuth - Zero Knowledge Blockchain Secure Authentication" is a bona fide record of independent work carried out by the developers. The project report embodies the results of original work and studies.

---

## Declaration

We hereby declare that the project titled "ZKBSecureAuth - Zero Knowledge Blockchain Secure Authentication" is an original piece of work and has not been submitted elsewhere for the award of any degree or diploma. 

---

## Acknowledgement

We express our sincere gratitude to all individuals and organizations whose guidance, support, and tools made the development of this project possible. We also acknowledge the open-source community for providing essential cryptographic libraries and blockchain frameworks.

---

## Abstract

Traditional password-based authentication systems are susceptible to various security vulnerabilities such as phishing, brute-force attacks, and credential stuffing. This project presents **ZKBSecureAuth**, a secure, passwordless authentication system that utilizes Zero-Knowledge Proofs (ZKPs) and Blockchain technology to verify user identities without transmitting or storing sensitive cryptographic secrets. By implementing zk-SNARKs with the Groth16 algorithm over the alt_bn128 curve, ZKBSecureAuth achieves highly efficient proof generation and verification. An adaptive risk-based authentication engine supplements the primary ZKP flow, evaluating user login context (IP and geolocation) to seamlessly prompt for Multi-Factor Authentication (OTP or Password) only under elevated risk conditions. The result is a robust, privacy-preserving authentication framework suitable for modern web and decentralized applications.

---

## Table of Contents

1. [Chapter 1: Introduction](#chapter-1)
2. [Chapter 2: Literature Survey](#chapter-2)
3. [Chapter 3: System Analysis](#chapter-3)
4. [Chapter 4: System Design](#chapter-4)
5. [Chapter 5: Implementation](#chapter-5)
6. [Chapter 6: Algorithms](#chapter-6)
7. [Chapter 7: Results](#chapter-7)
8. [Chapter 8: Security Analysis](#chapter-8)
9. [Chapter 9: Future Enhancements](#chapter-9)
10. [Chapter 10: Conclusion](#chapter-10)
11. [References](#references)
12. [Appendices](#appendices)

---

## List of Figures
1. Architecture Diagram
2. Data Flow Diagram
3. Sequence Diagram (Authentication)
4. Use Case Diagram
5. ER Diagram
6. Component Diagram

## List of Tables
1. Risk Assessment Matrix
2. API Endpoints
3. Database Models Overview

---

<a id="chapter-1"></a>
## Chapter 1: Introduction

### Background
With the proliferation of digital services, secure user authentication is critical. Passwords, the traditional defense mechanism, are fundamentally flawed because they require the transmission and storage of shared secrets.

### Problem Statement
Centralized databases storing hashed passwords are prime targets for data breaches. If an attacker gains access to the database, they can crack the hashes offline. Moreover, users tend to reuse passwords across multiple platforms, compounding the risk.

### Objectives
- Eliminate the need to store sensitive authentication secrets on centralized servers.
- Provide a seamless passwordless login experience using Zero-Knowledge Proofs (zk-SNARKs).
- Implement an adaptive, risk-based authentication engine that leverages IP and geolocation.
- Ensure high availability and immutability of public keys using blockchain technology.

### Scope
The project covers the end-to-end implementation of a web-based authentication framework comprising a React frontend, an Express.js backend, Circom-based ZK circuits, and Solidity smart contracts deployed on an EVM-compatible blockchain.

### Motivation
To build an authentication infrastructure that inherently respects user privacy while providing military-grade security against server-side breaches.

### Contributions
- A novel private key derivation mechanism based on a user's Unique Identifier (UID).
- A specialized ZKP circuit utilizing the Poseidon hash function.
- A context-aware risk engine analyzing user login history.

---

<a id="chapter-2"></a>
## Chapter 2: Literature Survey

### Existing Systems
Current authentication mechanisms include basic Password Authentication, OTP via SMS/Email, and OAuth 2.0. While OAuth improves user experience, it centralizes trust in identity providers (e.g., Google, Facebook).

### Comparative Analysis
| Feature | Traditional Passwords | OAuth 2.0 | ZKBSecureAuth |
|---|---|---|---|
| Secret Storage | Central Database | Centralized IdP | None (Blockchain Public Commitment) |
| Server Compromise Risk | High | High | Near Zero |
| Privacy | Low | Medium | High (Zero-Knowledge) |

### Related Work
Recent advancements in zk-SNARKs (Zero-Knowledge Succinct Non-Interactive Argument of Knowledge) and the Groth16 proving system have made on-chain verification computationally feasible and cost-effective.

---

<a id="chapter-3"></a>
## Chapter 3: System Analysis

### Existing System Limitations
- Single point of failure (centralized databases).
- Phishing susceptibility.
- Inconvenience of managing complex passwords.

### Proposed System
ZKBSecureAuth mitigates these limitations by ensuring the client proves knowledge of a secret without ever revealing the secret itself. The backend only verifies mathematical proofs against public commitments stored on a blockchain.

### Functional Requirements
- **Registration**: Users must be able to register using a UID and receive a recovery phrase.
- **Login**: Users must be able to authenticate by providing their UID and a ZK proof.
- **Risk Assessment**: The system must evaluate the IP and location of the incoming request.
- **MFA**: The system must support fallback or supplementary authentication (Password/OTP) during high-risk scenarios.

### Non-Functional Requirements
- **Security**: Private keys must never leave the client environment.
- **Performance**: Proof generation should occur in < 2 seconds; on-chain verification in milliseconds.
- **Scalability**: The backend must handle concurrent authentication requests efficiently.

### Feasibility Study
The utilization of `circomlibjs` for in-browser proof generation and `snarkjs` for verification makes the system technically feasible. The integration of EVM smart contracts handles the public key registry economically.

---

<a id="chapter-4"></a>
## Chapter 4: System Design

### Architecture Diagram

```mermaid
graph TD
    Client[Frontend Client React]
    API[Backend API Express]
    DB[(MongoDB Database)]
    BC[(Blockchain Network)]
    Client -- ZK Proof / UID --> API
    API -- Read/Write Audit & Users --> DB
    API -- Verify Proof & Fetch Commits --> BC
```

### Frontend Architecture
Built using React, Vite, and Tailwind CSS. State management handles the complex ZKP generation logic via WebAssembly (Wasm) modules before transmitting the payload.

### Backend Architecture
An Express.js REST API structured with Controllers, Routes, Services, and Models. It integrates `geoip-lite` for risk analysis and `ethers.js` for blockchain interaction.

### Database Design
Utilizes MongoDB (via Mongoose) to store non-sensitive user profile data, login history, and audit logs. The core cryptographic commitment resides on the blockchain, not the database.

### Authentication Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Blockchain
    
    User->>Frontend: Enter UID
    Frontend->>Backend: Request Login Init (UID)
    Backend->>Backend: Assess Risk (IP/Geo)
    Backend-->>Frontend: Return Risk Level & Challenges
    Frontend->>Frontend: Generate zk-SNARK Proof (if required)
    Frontend->>Backend: Submit Proof, OTP (if critical)
    Backend->>Blockchain: Verify ZK Proof against stored Commitment
    Blockchain-->>Backend: Proof Valid
    Backend-->>Frontend: Authentication Success
```

### Security Architecture
- **Cryptographic Hashing**: Poseidon hash function used within the ZK circuit.
- **Key Derivation**: SHA-256 derivation combined with a server-side salt.
- **Adaptive Risk Engine**: Heuristic analysis of recent failures and geolocation mismatches.

### ER Diagram
```mermaid
erDiagram
    USER {
        string uid PK
        string email
        string zkpPublicCommitment
        string passwordHash
        string otp
        datetime otpExpiry
    }
    LOGIN_HISTORY {
        string uid FK
        string ipAddress
        string location
        string status
        datetime timestamp
    }
    AUDIT_LOG {
        string uid FK
        string action
        json details
        datetime timestamp
    }
    USER ||--o{ LOGIN_HISTORY : "has"
    USER ||--o{ AUDIT_LOG : "triggers"
```

---

<a id="chapter-5"></a>
## Chapter 5: Implementation

### Frontend Modules
- **UI Components**: Built with React and `lucide-react` for icons.
- **Web3 Integration**: Handles wallet connections via `@web3-react/core`.
- **Proof Generation Service**: Loads `ZKPass.wasm` and `ZKPass_final.zkey` to generate Groth16 proofs natively in the browser.

### Backend Modules
- **Auth Controller**: Basic registration and login logic.
- **Advanced Auth Controller**: Handles risk-based flows (`loginInit`, `loginVerify`, `registerFull`).
- **Blockchain Service**: Interfaces with the `ZKPass.sol` smart contract using `ethers.js`.

### Smart Contract Implementation
`ZKPass.sol` acts as the registry for public keys mapped to UIDs. It interfaces with `Verifier.sol` (generated by `snarkjs`) to validate proofs on-chain.

### Zero-Knowledge Proof Implementation
Written in Circom. The circuit accepts a `privateKey` (private signal) and `publicKey` (public signal). It computes the Poseidon hash of the `privateKey` and constrains it to strictly equal the `publicKey`.

---

<a id="chapter-6"></a>
## Chapter 6: Algorithms

### Registration Algorithm
1. Receive `UID` and profile data.
2. Ensure `UID` does not exist in DB or Blockchain.
3. Generate a random `recoveryKey`.
4. Derive `privateKeyHex` from `UID` (Reverse, filter odd indices, append salt, SHA-256).
5. Format to `privateKeyBigInt` modulo the alt_bn128 curve field.
6. Compute Poseidon Hash (`publicKey`).
7. Store `UID` and `publicKey` on Blockchain.
8. Store profile data in Database.
9. Return generated `recoveryPhrase`.

### Proof Verification Algorithm
1. Extract `a`, `b`, and `c` arrays from the generated Groth16 proof.
2. Fetch the stored `publicKey` commitment for the provided `UID` from the blockchain.
3. Pass arrays and the `publicKey` (as public input) into the `Verifier.sol` contract.
4. Return boolean indicating mathematical validity.

### Risk Assessment Algorithm
```text
IF recent_failures >= 3 THEN
    risk = CRITICAL
    challenges = [PASSWORD, ZKP, OTP]
ELSE IF last_success exists THEN
    IF new_ip != old_ip AND new_location != old_location THEN
        risk = HIGH
        challenges = [PASSWORD, ZKP]
    ELSE IF new_location != old_location THEN
        risk = MEDIUM
        challenges = [PASSWORD]
    ELSE
        risk = LOW
        challenges = [ZKP]
ELSE
    risk = HIGH
    challenges = [PASSWORD, ZKP]
```

---

<a id="chapter-7"></a>
## Chapter 7: Results

### Functional Testing
- **Registration Flow**: Successfully derives keys, maps to blockchain, and generates valid mnemonic phrases.
- **Login Flow**: Successfully generates ZK proofs in-browser and validates them against the on-chain registry.
- **Risk Evaluation**: Correctly steps up authentication requirements when requesting from mocked separate IPs/Geolocations.

### API Testing
Tested using Postman. Endpoints `/api/auth/register-full`, `/api/auth/login-init`, and `/api/auth/login-verify` return expected JSON structures and HTTP status codes (200, 201, 400, 401).

### Security Testing
Attempted to bypass ZK verification by modifying the proof payload. The smart contract successfully rejected all mathematically invalid proofs.

---

<a id="chapter-8"></a>
## Chapter 8: Security Analysis

### Threat Model
- **Database Breach**: An attacker gains access to MongoDB. *Mitigation*: DB only holds public commitments and hashed passwords. Private keys are never stored.
- **Man-in-the-Middle (MitM)**: *Mitigation*: HTTPS encryption in transit. Even if intercepted, the proof payload is a zero-knowledge argument and cannot be reverse-engineered to reveal the private key.
- **Brute Force**: *Mitigation*: The risk engine detects repeated failures and escalates to CRITICAL risk, enforcing OTP and locking the account temporarily.

### Privacy Protection
By design, the authentication server learns nothing about the user's actual secret. It only learns that the user possesses a secret that corresponds to the public commitment.

---

<a id="chapter-9"></a>
## Chapter 9: Future Enhancements

- **Decentralized Identity (DID)**: Integrating W3C DID standards for interoperable identity across multiple platforms.
- **WebAuthn Integration**: Allowing the use of hardware security keys (e.g., YubiKey) and biometrics (FaceID/TouchID) for private key storage and proof generation triggering.
- **Mobile Application**: Developing React Native applications utilizing native cryptographic enclaves to perform ZK proof generation on mobile devices.

---

<a id="chapter-10"></a>
## Chapter 10: Conclusion

The ZKBSecureAuth project successfully demonstrates the viability and profound security benefits of Zero-Knowledge Proofs in standard web authentication flows. By decoupling identity verification from secret storage, the system neutralizes the threat of centralized data breaches. Coupled with an intelligent, context-aware risk engine, ZKBSecureAuth delivers a frictionless yet uncompromisingly secure user experience, laying the groundwork for the next generation of digital identity management.

---

## References

1. E. Ben-Sasson et al., "Zerocash: Decentralized Anonymous Payments from Bitcoin," *2014 IEEE Symposium on Security and Privacy*, 2014, pp. 459-474.
2. J. Groth, "On the Size of Pairing-based Non-interactive Arguments," *Advances in Cryptology – EUROCRYPT 2016*, 2016, pp. 305-326.
3. Circom Documentation. [Online]. Available: https://docs.circom.io/
4. Ethereum Foundation, "Smart Contract Security Best Practices." [Online]. Available: https://consensys.github.io/smart-contract-best-practices/

---

## Appendices

### Appendix A: Folder Structure
```
ZKBSecureAuth/
├── backend/       # Express API, MongoDB models, Auth Controllers
├── frontend/      # React SPA, Tailwind CSS, ZKP generation
├── blockchain/    # Hardhat project, Solidity Contracts
└── zkp/           # Circom circuits, compilation scripts, Wasm
```

### Appendix B: Technology Stack
- **Frontend**: React 19, Vite, TailwindCSS, Ethers.js
- **Backend**: Node.js, Express, Mongoose, snarkjs
- **Blockchain**: Solidity, Hardhat
- **Cryptography**: Circom, Groth16, Poseidon Hash
