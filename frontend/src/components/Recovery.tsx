import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, ShieldAlert, Loader2, ArrowLeft } from 'lucide-react';

interface RecoveryProps {
  onRecoverySuccess: (uid: string) => void;
  onCancel: () => void;
}

const Recovery = ({ onRecoverySuccess, onCancel }: RecoveryProps) => {
  const navigate = useNavigate();
  const [phrase, setPhrase] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phrase.trim()) return toast.error('Recovery phrase is required');
    
    try {
      setLoading(true);
      const loadingToast = toast.loading('Decrypting identity matrix...');
      
      const response = await fetch('http://localhost:3001/api/auth/verify-recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recoveryPhrase: phrase })
      });
      
      const data = await response.json();
      toast.dismiss(loadingToast);
      
      if (!response.ok) throw new Error(data.message || 'Recovery failed');
      
      toast.success('Identity recovered successfully');
      onRecoverySuccess(data.uid);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Invalid recovery phrase');
    } finally {
      setLoading(false);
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
        <div className="w-16 h-16 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8 text-orange-500" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Node Recovery</h2>
        <p className="text-gray-400">Restore access using your master cryptographic phrase</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <div className="absolute top-3 left-3 flex items-start pointer-events-none">
            <KeyRound className="h-5 w-5 text-gray-500" />
          </div>
          <textarea
            id="phrase"
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            placeholder="Enter your 24-word recovery phrase..."
            required
            disabled={loading}
            className="glass-input pl-10 h-32 resize-none leading-relaxed"
          />
        </div>

        <div className="flex gap-4 pt-2">
          <button 
            type="button" 
            className="btn-secondary w-1/3 flex items-center justify-center gap-2" 
            onClick={() => { onCancel(); navigate('/auth/login'); }} 
            disabled={loading}
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <button type="submit" className="w-2/3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-medium py-3 px-4 rounded-lg shadow-lg shadow-orange-500/20 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2" disabled={loading}>
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Decrypting...</> : 'Restore Identity'}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default Recovery;