pragma circom 2.0.0;

include "node_modules/circomlib/circuits/poseidon.circom";

template ZKPass() {
    // Private input (only known to the user)
    signal input privateKey;
    
    // Public input (stored on the blockchain)
    signal input publicKey;

    // Hash the private key
    component poseidon = Poseidon(1);
    poseidon.inputs[0] <== privateKey;

    // Constrain the hashed private key to strictly equal the public key
    publicKey === poseidon.out;
}

// Set publicKey as the only public signal
component main {public [publicKey]} = ZKPass();
