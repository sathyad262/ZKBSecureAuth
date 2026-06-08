const testAuth = async () => {
  try {
    console.log("1. Verifying Database is empty...");
    const debugRes = await fetch('http://localhost:3001/api/auth/debug-users');
    const users = await debugRes.json();
    if (users.length > 0) throw new Error("Users still exist in DB!");
    console.log("-> DB is clean.");

    console.log("\n2. Testing Registration...");
    const regRes = await fetch('http://localhost:3001/api/auth/register-full', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test User',
        uid: 'test-node-1',
        dob: '2000-01-01',
        phone: '1234567890',
        email: 'test@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!'
      })
    });
    const regData = await regRes.json();
    if (!regData.success) throw new Error(regData.message);
    console.log("-> Registration successful.");

    console.log("\n3. Testing Login Init...");
    const loginInitRes = await fetch('http://localhost:3001/api/auth/login-init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid: 'test-node-1' })
    });
    const initData = await loginInitRes.json();
    if (!initData.success) throw new Error(initData.message);
    console.log("-> Login Init successful. Risk Level:", initData.riskLevel);

    console.log("\n4. Testing Login Verify...");
    const loginVerifyRes = await fetch('http://localhost:3001/api/auth/login-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uid: 'test-node-1',
        password: 'Password123!',
        proof: {
          pi_a: ["1", "2"],
          pi_b: [["1", "2"], ["3", "4"]],
          pi_c: ["1", "2"]
        }
      })
    });
    const verifyData = await loginVerifyRes.json();
    if (!verifyData.success) throw new Error(verifyData.message);
    console.log("-> Login Verify successful. Authorized UID:", verifyData.uid);

    console.log("\nALL VERIFICATIONS PASSED.");
  } catch (err) {
    console.error("Test failed:", err.message);
  }
};

testAuth();
