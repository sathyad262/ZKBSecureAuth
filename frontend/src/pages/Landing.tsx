import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Lock, Fingerprint, ChevronRight } from 'lucide-react';

export const Landing: React.FC = () => {
  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Navbar */}
      <nav className="absolute top-0 w-full p-6 flex justify-between items-center z-50">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-cyber-blue drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
          <span className="text-2xl font-bold tracking-widest text-white">ZKBSecureAuth</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/auth/login" className="text-gray-300 hover:text-white transition-colors">Sign In</Link>
          <Link to="/auth/register" className="px-5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-all backdrop-blur-md">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-cyber-blue/10 rounded-full animate-[spin_60s_linear_infinite]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-cyber-purple/10 rounded-full animate-[spin_90s_linear_infinite_reverse]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyber-blue/20 rounded-full blur-[100px]" />

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center z-10 max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue mb-8 text-sm font-mono">
            <span className="w-2 h-2 rounded-full bg-cyber-blue animate-pulse" />
            ZKB RISK ENGINE ONLINE
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight">
            Identity, <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-cyber-purple">Cryptographically Verified.</span>
          </h1>
          
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Eliminate credential theft. ZKBSecureAuth combines Zero-Knowledge Proofs, Blockchain Verification, and Adaptive Risk Analysis to authenticate users without storing or transmitting passwords.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/auth/register" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-cyber-blue to-cyber-purple text-white font-bold text-lg hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-all flex items-center justify-center gap-2 hover:scale-105 active:scale-95">
              Create Identity <ChevronRight className="w-5 h-5" />
            </Link>
            <Link to="/auth/login" className="w-full sm:w-auto px-8 py-4 rounded-xl glass-panel text-white font-bold text-lg hover:bg-white/10 transition-all text-center">
              Sign In
            </Link>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 max-w-6xl w-full z-10 px-4"
        >
          <div className="glass-panel p-8 hover:-translate-y-2 transition-transform duration-300">
            <Lock className="w-10 h-10 text-cyber-blue mb-4 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
            <h3 className="text-xl font-bold text-white mb-2">Zero-Knowledge Proofs</h3>
            <p className="text-gray-400">Generate cryptographic proofs entirely in the browser. The server validates identity without ever seeing your private key.</p>
          </div>
          <div className="glass-panel p-8 hover:-translate-y-2 transition-transform duration-300">
            <Fingerprint className="w-10 h-10 text-cyber-purple mb-4 drop-shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
            <h3 className="text-xl font-bold text-white mb-2">Contextual Risk Engine</h3>
            <p className="text-gray-400">Dynamically evaluates IP and Geolocation logic to seamlessly enforce step-up authentication exclusively when anomalies are detected.</p>
          </div>
          <div className="glass-panel p-8 hover:-translate-y-2 transition-transform duration-300">
            <Shield className="w-10 h-10 text-cyber-green mb-4 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            <h3 className="text-xl font-bold text-white mb-2">Blockchain Immutable</h3>
            <p className="text-gray-400">Your public identity commitments are anchored to an Ethereum smart contract preventing centralized database tampering.</p>
          </div>
        </motion.div>
      </main>

      {/* Footer Tagline */}
      <footer className="w-full text-center py-6 border-t border-white/10 z-10">
        <p className="text-sm text-gray-500">Powered by Zero Knowledge Proofs • Blockchain Verification • Adaptive MFA</p>
      </footer>
    </div>
  );
};
