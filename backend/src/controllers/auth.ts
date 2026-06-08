import { Request, Response, RequestHandler } from 'express';
import crypto from 'crypto';
import { ethers } from 'ethers';
import * as snarkjs from 'snarkjs';
import { storeUIDOnBlockchain, checkUIDExists, verifyProofOnBlockchain } from '../services/blockchain';
import { WORD_MAP } from '../utils/wordMap';
import path from 'path';
// @ts-ignore
import { buildPoseidon } from 'circomlibjs';

// Secret salt for key derivation (should be in .env)
const SECRET_SALT = process.env.SECRET_SALT || 'zkpass_secret_salt_for_key_derivation';
export const FIELD_MODULUS = BigInt('21888242871839275222246405745257275088548364400416034343698204186575808495617');

export const register: RequestHandler = async (req, res) => {
  try {
    const { uid, publicKey } = req.body;

    if (!uid) {
      res.status(400).json({ success: false, message: 'UID is required' });
      return;
    }

    // Check if UID already exists
    const uidExists = await checkUIDExists(uid);
    if (uidExists) {
      res.status(400).json({ success: false, message: 'UID already exists' });
      return;
    }

    // Generate revoveryKey
    const revoveryKey = crypto.randomBytes(32).toString('hex');
    
    // Generate recovery phrase (using the new method)
    const recoveryPhrase = generateRecoveryPhrase(uid, revoveryKey);

    // Derive privateKey and compute Poseidon publicKey
    const privateKeyHex = derivePrivateKey(uid);
    const privateKeyBigInt = BigInt('0x' + privateKeyHex) % FIELD_MODULUS;
    const poseidon = await buildPoseidon();
    const hash = poseidon([privateKeyBigInt]);
    const computedPublicKey = poseidon.F.toString(hash);

    // Store UID and publicKey on blockchain
    await storeUIDOnBlockchain(uid, computedPublicKey);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      recoveryPhrase
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

export const login: RequestHandler = async (req, res) => {
  try {
    const { uid, proof } = req.body;

    if (!uid) {
      res.status(400).json({ success: false, message: 'UID is required' });
      return;
    }

    // Check if UID exists on blockchain
    const uidExists = await checkUIDExists(uid);
    if (!uidExists) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // Generate proof if missing
    let proofToVerify = proof;
    if (!proofToVerify) {
      const privateKeyHex = derivePrivateKey(uid);
      const privateKeyBigInt = BigInt('0x' + privateKeyHex) % FIELD_MODULUS;
      
      const poseidon = await buildPoseidon();
      const hash = poseidon([privateKeyBigInt]);
      const computedPublicKey = poseidon.F.toString(hash);

      const wasmPath = path.join(process.cwd(), '../zkp/ZKPass_js/ZKPass.wasm');
      const zkeyPath = path.join(process.cwd(), '../zkp/ZKPass_final.zkey');
      
      const { proof: generatedProof } = await snarkjs.groth16.fullProve(
        { privateKey: privateKeyBigInt.toString(), publicKey: computedPublicKey },
        wasmPath,
        zkeyPath
      );
      proofToVerify = generatedProof;
    }

    // Format proof for Solidity verifier
    const formattedA = [proofToVerify.pi_a[0], proofToVerify.pi_a[1]];
    const formattedB = [
      [proofToVerify.pi_b[0][1], proofToVerify.pi_b[0][0]],
      [proofToVerify.pi_b[1][1], proofToVerify.pi_b[1][0]]
    ];
    const formattedC = [proofToVerify.pi_c[0], proofToVerify.pi_c[1]];

    // Verify ZKP proof on blockchain
    const isProofValid = await verifyProofOnBlockchain(
      uid,
      formattedA,
      formattedB,
      formattedC
    );

    if (!isProofValid) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      uid
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

/**
 * Verify recovery phrase and derive UID
 */
export const verifyRecoveryPhrase: RequestHandler = async (req, res) => {
  try {
    const { recoveryPhrase } = req.body;

    // Input validation
    if (!recoveryPhrase || typeof recoveryPhrase !== 'string') {
      res.status(400).json({ 
        success: false, 
        message: 'Recovery phrase must be a non-empty string' 
      });
      return;
    }

    // Validate recovery phrase format (should be space-separated words)
    if (!/^[\w\s]+$/.test(recoveryPhrase)) {
      res.status(400).json({ 
        success: false, 
        message: 'Invalid recovery phrase format' 
      });
      return;
    }

    try {
      // Derive UID from recovery phrase
      const { uid, privateKey } = deriveUIDFromRecoveryPhrase(recoveryPhrase);


      // Check if UID exists on blockchain
      const uidExists = await checkUIDExists(uid);
      if (!uidExists) {
        res.status(404).json({ 
          success: false, 
          message: 'Invalid recovery phrase - UID not found' 
        });
        return;
      }

      // Get the public key from the private key using Poseidon
      const privateKeyBigInt = BigInt('0x' + privateKey) % FIELD_MODULUS;
      const poseidon = await buildPoseidon();
      const hash = poseidon([privateKeyBigInt]);
      const publicKey = poseidon.F.toString(hash);

      // Return success response matching SDK interface
      res.status(200).json({
        success: true,
        message: 'Recovery successful',
        uid,
        publicKey
      });
    } catch (derivationError) {
      res.status(400).json({ 
        success: false, 
        message: 'Invalid recovery phrase - could not derive UID' 
      });
      return;
    }
  } catch (error) {
    console.error('Recovery error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during recovery',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Derive a private key from the UID
 */
export function derivePrivateKey(uid: string): string {
  // Step 1: Reverse the UID
  const reversed = uid.split('').reverse().join('');

  // Step 2: Take characters at odd indices
  const oddChars = reversed
    .split('')
    .filter((_, index) => index % 2 === 1)
    .join('');

  // Step 3: Concatenate with a static salt (known only to you)
  const withSalt = oddChars + SECRET_SALT;

  // Step 4: SHA-256 the result
  const privateKey = crypto.createHash('sha256').update(withSalt).digest('hex');
  
  return privateKey;
}

/**
 * Generate a recovery phrase from UID and private key
 */
export const generateRecoveryPhrase = (uid: string, revoveryKey: string): string => {
  // Take 3 random characters from the revoveryKey
  const recvKeyChar = revoveryKey.substring(0, 3);
  
  // Take 3 random characters from the salt
  const saltChars = SECRET_SALT.substring(0, 3);
  
  // Combine: recvKeyChar + uid + saltChars
  const combinedString = recvKeyChar + uid + saltChars;
  
  // Generate phrase from combined string using word map
  let phraseParts: string[] = [];
  
  for (let i = 0; i < combinedString.length; i++) {
    const char = combinedString[i];
    const words = WORD_MAP[char] || [];
    
    if (words.length > 0) {
      // Randomly select a word variant
      const randomIndex = Math.floor(Math.random() * words.length);
      phraseParts.push(words[randomIndex]);
    }
  }
  
  return phraseParts.join(' ');
};

/**
 * Derive UID and private key information from recovery phrase
 */
const deriveUIDFromRecoveryPhrase = (recoveryPhrase: string): { uid: string, privateKey: string } => {
  const words = recoveryPhrase.split(' ');
  let combinedString = '';
  
  for (const word of words) {
    let foundChar = '';
    // Search WORD_MAP to find which character's word list contains this word
    for (const [char, wordList] of Object.entries(WORD_MAP)) {
      const index = wordList.indexOf(word);
      if (index !== -1) {
        foundChar = char;
        break;
      }
    }
    combinedString += foundChar;
  }
  
  // The first 3 characters are from the private key
  const priKeyChars = combinedString.substring(0, 3);
  
  // The last 3 characters are from the salt
  const saltChars = combinedString.substring(combinedString.length - 3);
  
  // The middle part is the UID
  const uid = combinedString.substring(3, combinedString.length - 3);
  
  // Recreate a private key using the private key chars and derivation function
  // const publicKey = priKeyChars + uid; // Create a pseudo-public key
  const privateKey = derivePrivateKey(uid);
  
  // Ensure the private key is a valid hex string
  const validPrivateKey = /^[0-9a-fA-F]+$/.test(privateKey) 
    ? privateKey 
    : crypto.createHash('sha256').update(privateKey).digest('hex');
  
  return { uid, privateKey: validPrivateKey };
};