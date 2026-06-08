import { Router } from 'express';
import { register, login, verifyRecoveryPhrase } from '../controllers/auth';

const router = Router();

// Register a new user with UID
router.post('/register', register);

// Login with UID and ZKP proof
router.post('/login', login);

// Verify recovery phrase and derive UID
router.post('/verify-recovery', verifyRecoveryPhrase);

import { registerFull, loginInit, loginVerify, debugUsers } from '../controllers/authAdvanced';

// Advanced Auth Flows
router.post('/register-full', registerFull);
router.post('/login-init', loginInit);
router.post('/login-verify', loginVerify);

// Debug Route
router.get('/debug-users', debugUsers);

export default router;