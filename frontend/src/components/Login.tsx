import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Shield, Lock, ShieldAlert, KeyRound, Loader2, Key } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (uid: string) => void;
  onForgotUID: () => void;
}

const Login = ({ onLoginSuccess, onForgotUID }: LoginProps) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [uid, setUid] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  const [riskLevel, setRiskLevel] = useState<string | null>(null);
  const [challenges, setChallenges] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleInit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid.trim()) return toast.error('UID is required');
    
    try {
      setLoading(true);
      const loadingToast = toast.loading('Running risk heuristics...');
      
      const response = await fetch('http://localhost:3001/api/auth/login-init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid })
      });
      
      const data = await response.json();
      toast.dismiss(loadingToast);
      
      if (!response.ok) throw new Error(data.message || 'Initialization failed');
      
      setRiskLevel(data.riskLevel);
      setChallenges(data.challenges);
      setStep(2);
      
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Initialization failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const loadingToast = toast.loading('Cryptographically verifying identity...');

      let proof = null;
      if (challenges.includes('ZKP')) {
         // Mock proof for frontend UI
         proof = {
           pi_a: ["1", "2", "3"],
           pi_b: [["1", "2"], ["3", "4"], ["5", "6"]],
           pi_c: ["1", "2", "3"]
         };
      }
      
      const response = await fetch('http://localhost:3001/api/auth/login-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid, password, otp, proof })
      });
      
      const data = await response.json();
      toast.dismiss(loadingToast);
      
      if (!response.ok) throw new Error(data.message || 'Verification failed');
      
      toast.success('Authentication sequence complete.');
      onLoginSuccess(data.uid);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = () => {
    switch(riskLevel) {
      case 'LOW': return 'text-cyber-green border-cyber-green bg-cyber-green/10';
      case 'MEDIUM': return 'text-yellow-500 border-yellow-500 bg-yellow-500/10';
      case 'HIGH': return 'text-orange-500 border-orange-500 bg-orange-500/10';
      case 'CRITICAL': return 'text-red-500 border-red-500 bg-red-500/10';
      default: return 'text-cyber-blue border-cyber-blue bg-cyber-blue/10';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-panel p-8 w-full shadow-2xl shadow-cyber-blue/10"
    >
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">ZKBSecureAuth Login</h2>
        <p className="text-gray-400">Authenticate to the secure network</p>
      </div>
      
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.form 
            key="step1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onSubmit={handleInit} 
            className="space-y-6"
          >
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <KeyRound className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="text"
                id="uid"
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                placeholder="Global Username (UID)"
                disabled={loading}
                className="glass-input pl-10"
              />
            </div>
            
            <button type="submit" className="btn-primary flex items-center justify-center gap-2" disabled={loading}>
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Evaluating...</> : 'Initiate Handshake'}
            </button>
            
            <div className="flex justify-between items-center mt-6 text-sm">
              <button type="button" onClick={() => { onForgotUID(); navigate('/auth/recovery'); }} className="text-gray-400 hover:text-white transition-colors">
                Recover Node
              </button>
              <button type="button" onClick={() => navigate('/auth/register')} className="text-cyber-blue hover:text-blue-400 transition-colors">
                Deploy New Node
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.form 
            key="step2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onSubmit={handleVerify} 
            className="space-y-6"
          >
            <div className={`p-4 rounded-xl border flex items-center gap-3 ${getRiskColor()} backdrop-blur-sm`}>
              <ShieldAlert className="w-6 h-6" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider opacity-70">Heuristic Risk Assessment</div>
                <div className="font-bold">{riskLevel} RISK ANOMALY DETECTED</div>
              </div>
            </div>

            {challenges.includes('PASSWORD') && (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Master Password"
                  required
                  disabled={loading}
                  className="glass-input pl-10"
                />
              </div>
            )}

            {challenges.includes('OTP') && (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Key className="h-5 w-5 text-red-500" />
                </div>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit Override Code"
                  required
                  disabled={loading}
                  className="glass-input pl-10 border-red-500/50 focus:ring-red-500/50"
                />
                <p className="text-xs text-red-400 mt-2 font-mono">Authorization override dispatched to registered comms.</p>
              </div>
            )}

            {challenges.includes('ZKP') && (
              <div className="p-5 border border-dashed border-white/20 rounded-xl bg-dark-900/50 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyber-blue to-transparent opacity-50"></div>
                <Shield className="w-8 h-8 text-cyber-blue mx-auto mb-2 opacity-80" />
                <h4 className="font-bold text-white text-sm mb-1">Zero-Knowledge Circuit Enabled</h4>
                <p className="text-xs text-gray-400">Cryptographic proof generation armed. Identity payload will be secured.</p>
              </div>
            )}
            
            <div className="flex gap-4 pt-2">
              <button type="button" className="btn-secondary w-1/3" onClick={() => setStep(1)} disabled={loading}>
                Abort
              </button>
              <button type="submit" className="btn-primary w-2/3 flex items-center justify-center gap-2" disabled={loading}>
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Verifying...</> : 'Transmit Auth Payload'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Login;