./circom.exe ZKPass.circom --wasm --r1cs --sym
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

snarkjs powersoftau new bn128 12 pot12_0000.ptau -v
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

snarkjs powersoftau contribute pot12_0000.ptau pot12_0001.ptau --name="First contribution" -v -e="random text"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

snarkjs powersoftau prepare phase2 pot12_0001.ptau pot12_final.ptau -v
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

snarkjs groth16 setup ZKPass.r1cs pot12_final.ptau ZKPass_0000.zkey
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

snarkjs zkey contribute ZKPass_0000.zkey ZKPass_final.zkey --name="1st Contributor Name" -v -e="another random text"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

snarkjs zkey export verificationkey ZKPass_final.zkey verification_key.json
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

snarkjs zkey export solidityverifier ZKPass_final.zkey Verifier.sol
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Setup completed successfully."
