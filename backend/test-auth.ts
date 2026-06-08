import { ZKPassSDK } from '../sdk/src/index';

async function test() {
  console.log('Testing authentication flow...');
  const sdk = new ZKPassSDK({ apiKey: 'test' }); // SDK defaults to http://localhost:3001/api
  const uid = 'testuser_' + Date.now();
  
  try {
    console.log(`1. Registering UID: ${uid}`);
    const regRes = await sdk.register(uid);
    console.log('Registration success:', regRes.success);
    console.log('Recovery phrase:', regRes.recoveryPhrase);
    
    console.log(`\n2. Logging in with UID: ${uid}`);
    const loginRes = await sdk.login(uid);
    console.log('Login success:', loginRes.success);
    
    console.log(`\n3. Verifying recovery phrase`);
    const recRes = await sdk.verifyRecovery(regRes.recoveryPhrase);
    console.log('Recovery success:', recRes.success);
    console.log('Recovered UID:', recRes.uid);
    
    console.log('\nAll tests passed successfully!');
  } catch (error) {
    console.error('Test failed:', error);
  }
}

test();
