import React from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Background glowing orbs */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyber-blue/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyber-purple/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
        
        {/* Left Side: Branding / Marketing */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="hidden lg:flex flex-col justify-center p-12 glass-panel h-full min-h-[600px]"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyber-blue to-cyber-purple flex items-center justify-center shadow-lg shadow-cyber-blue/20">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">ZKBSecureAuth</h1>
          </div>
          
          <h2 className="text-4xl font-bold leading-tight mb-6">
            Zero-Knowledge <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-cyber-purple">Absolute Security.</span>
          </h2>
          
          <p className="text-gray-400 text-lg leading-relaxed mb-12">
            The next generation of authentication. We mathematically prove your identity without ever storing or transmitting your private keys. Welcome to the future of the decentralized web.
          </p>

          <div className="mt-auto">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1"><Shield className="w-4 h-4 text-cyber-green" /> SOC2 Compliant</span>
              <span className="flex items-center gap-1"><Shield className="w-4 h-4 text-cyber-green" /> End-to-End Encrypted</span>
            </div>
          </div>
        </motion.div>

        {/* Right Side: The Form Router Outlet */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full max-w-md mx-auto"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
};
