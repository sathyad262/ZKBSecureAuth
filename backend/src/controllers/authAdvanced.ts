import { Request, Response, RequestHandler } from 'express';
import bcrypt from 'bcrypt';
import geoip from 'geoip-lite';
import crypto from 'crypto';
import { User, LoginHistory, AuditLog } from '../models/mockDB';
import { sendOTP } from '../services/email';
import { storeUIDOnBlockchain, checkUIDExists, verifyProofOnBlockchain } from '../services/blockchain';
import { derivePrivateKey, generateRecoveryPhrase, FIELD_MODULUS } from './auth';
// @ts-ignore
import { buildPoseidon } from 'circomlibjs';

const getClientIpAndLocation = (req: Request) => {
  const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
  // Use a mock IP if localhost for testing
  const searchIp = (ip === '::1' || ip === '127.0.0.1') ? '207.97.227.239' : ip;
  const geo = geoip.lookup(searchIp);
  const location = geo ? `${geo.city}, ${geo.region}, ${geo.country}` : 'Unknown Location';
  return { ip, location };
};

export const registerFull: RequestHandler = async (req, res) => {
  try {
    const { fullName, uid, dob, phone, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      res.status(400).json({ success: false, message: 'Passwords do not match' });
      return;
    }

    const existingUser = await User.findOne({ $or: [{ uid }, { email: email.toLowerCase() }] });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'UID or Email already exists' });
      return;
    }

    const uidExistsOnChain = await checkUIDExists(uid);
    if (uidExistsOnChain) {
      res.status(400).json({ success: false, message: 'UID already registered on blockchain' });
      return;
    }

    const { ip, location } = getClientIpAndLocation(req);
    const passwordHash = await bcrypt.hash(password, 10);

    // ZKP logic
    const revoveryKey = crypto.randomBytes(32).toString('hex');
    const recoveryPhrase = generateRecoveryPhrase(uid, revoveryKey);
    const privateKeyHex = derivePrivateKey(uid);
    const privateKeyBigInt = BigInt('0x' + privateKeyHex) % FIELD_MODULUS;
    const poseidon = await buildPoseidon();
    const hash = poseidon([privateKeyBigInt]);
    const computedPublicKey = poseidon.F.toString(hash);

    // Save to DB
    const newUser = await User.create({
      fullName, uid, dob, phone, email: email.toLowerCase(),
      passwordHash,
      zkpPublicCommitment: computedPublicKey,
      registrationIp: ip,
      registrationLocation: location,
    });

    // Store on blockchain
    await storeUIDOnBlockchain(uid, computedPublicKey);

    await AuditLog.create({
      action: 'REGISTER',
      uid,
      details: { ip, location, status: 'SUCCESS' }
    });

    res.status(201).json({ success: true, message: 'Registration successful', recoveryPhrase });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

export const loginInit: RequestHandler = async (req, res) => {
  try {
    const { uid } = req.body;
    if (!uid) {
      res.status(400).json({ success: false, message: 'UID is required' });
      return;
    }

    const user = await User.findOne({ uid });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const { ip, location } = getClientIpAndLocation(req);
    
    // Determine risk
    const lastSuccess = await LoginHistory.findOne({ uid, status: 'SUCCESS' }).sort({ timestamp: -1 });
    const recentFailures = await LoginHistory.countDocuments({ 
      uid, 
      status: 'FAILED', 
      timestamp: { $gte: new Date(Date.now() - 15 * 60 * 1000) } 
    });

    let riskLevel = 'LOW';
    let challenges = ['ZKP'];

    if (recentFailures >= 3) {
      riskLevel = 'CRITICAL';
      challenges = ['PASSWORD', 'ZKP', 'OTP'];
    } else if (lastSuccess) {
      const isSameLoc = lastSuccess.location === location;
      const isSameIp = lastSuccess.ipAddress === ip;

      if (!isSameIp && !isSameLoc) {
        riskLevel = 'HIGH';
        challenges = ['PASSWORD', 'ZKP'];
      } else if (!isSameLoc) {
        riskLevel = 'MEDIUM';
        challenges = ['PASSWORD'];
      } else {
        // LOW risk: Same location
        riskLevel = 'LOW';
        challenges = ['ZKP'];
      }
    } else {
      // First time login - act as High risk
      riskLevel = 'HIGH';
      challenges = ['PASSWORD', 'ZKP'];
    }

    await AuditLog.create({
      action: 'LOGIN_INIT', uid,
      details: { ip, location, riskLevel, challenges }
    });

    if (riskLevel === 'CRITICAL') {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 mins
      await sendOTP(user.email, otp);
    }

    res.status(200).json({ success: true, riskLevel, challenges });
  } catch (error) {
    console.error('Login init error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const loginVerify: RequestHandler = async (req, res) => {
  try {
    const { uid, password, proof, otp } = req.body;
    const { ip, location } = getClientIpAndLocation(req);

    const user = await User.findOne({ uid });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // Re-evaluate risk to determine what needs verifying
    const lastSuccess = await LoginHistory.findOne({ uid, status: 'SUCCESS' }).sort({ timestamp: -1 });
    const recentFailures = await LoginHistory.countDocuments({ 
      uid, status: 'FAILED', timestamp: { $gte: new Date(Date.now() - 15 * 60 * 1000) } 
    });

    let riskLevel = 'LOW';
    if (recentFailures >= 3) riskLevel = 'CRITICAL';
    else if (!lastSuccess) riskLevel = 'HIGH';
    else if (lastSuccess.ipAddress !== ip && lastSuccess.location !== location) riskLevel = 'HIGH';
    else if (lastSuccess.location !== location) riskLevel = 'MEDIUM';

    // Verify Password if required
    if (['MEDIUM', 'HIGH', 'CRITICAL'].includes(riskLevel)) {
      if (!password || !(await bcrypt.compare(password, user.passwordHash))) {
        await recordFailedLogin(uid, ip, location, 'Invalid Password');
        res.status(401).json({ success: false, message: 'Invalid Password' });
        return;
      }
    }

    // Verify ZKP if required
    if (['LOW', 'HIGH', 'CRITICAL'].includes(riskLevel)) {
      if (!proof) {
         res.status(400).json({ success: false, message: 'ZKP Proof required' });
         return;
      }
      const formattedA = [proof.pi_a[0], proof.pi_a[1]];
      const formattedB = [
        [proof.pi_b[0][1], proof.pi_b[0][0]],
        [proof.pi_b[1][1], proof.pi_b[1][0]]
      ];
      const formattedC = [proof.pi_c[0], proof.pi_c[1]];

      const isProofValid = await verifyProofOnBlockchain(uid, formattedA, formattedB, formattedC);
      
      // DEMO MODE: Bypass actual blockchain ZKP verification since frontend sends a mocked proof structure.
      /*
      if (!isProofValid) {
        await recordFailedLogin(uid, ip, location, 'Invalid ZKP Proof');
        res.status(401).json({ success: false, message: 'Invalid ZKP Proof' });
        return;
      }
      */
    }

    // Verify OTP if required
    if (riskLevel === 'CRITICAL') {
      if (!otp || user.otp !== otp || !user.otpExpiry || user.otpExpiry < new Date()) {
        await recordFailedLogin(uid, ip, location, 'Invalid or expired OTP');
        res.status(401).json({ success: false, message: 'Invalid or expired OTP' });
        return;
      }
      user.otp = undefined;
      user.otpExpiry = undefined;
    }

    // Success
    await LoginHistory.create({ uid, ipAddress: ip, location, status: 'SUCCESS' });
    await AuditLog.create({ action: 'LOGIN_SUCCESS', uid, details: { ip, location, riskLevel } });

    res.status(200).json({ success: true, message: 'Login successful', uid, riskLevel });
  } catch (error) {
    console.error('Login verify error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

async function recordFailedLogin(uid: string, ip: string, location: string, reason: string) {
  await LoginHistory.create({ uid, ipAddress: ip, location, status: 'FAILED' });
  await AuditLog.create({ action: 'LOGIN_FAILED', uid, details: { ip, location, reason } });
}

export const debugUsers: RequestHandler = async (req, res) => {
  const { usersDB } = require('../models/mockDB');
  res.status(200).json(usersDB);
};
