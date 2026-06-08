import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Copy, CheckCircle2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

interface RecoveryPhraseDisplayProps {
  recoveryPhrase: string;
  onContinue: () => void;
}

const RecoveryPhraseDisplay = ({ recoveryPhrase, onContinue }: RecoveryPhraseDisplayProps) => {
  const navigate = useNavigate();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(recoveryPhrase);
    setCopied(true);
    toast.success('Recovery phrase copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinue = () => {
    onContinue();
    navigate('/auth/login');
  };

  const words = recoveryPhrase.split(' ').filter(word => word.trim().length > 0);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-panel p-8 w-full shadow-2xl shadow-cyber-blue/10 max-w-2xl mx-auto"
    >
      <div className="mb-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-cyber-green/10 border border-cyber-green/20 flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-8 h-8 text-cyber-green" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Master Seed Generated</h2>
        <p className="text-gray-400">This is the only key capable of restoring your identity node.</p>
      </div>

      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-8 flex items-start gap-3">
        <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-red-200">
          <strong>CRITICAL WARNING:</strong> Write this phrase down and store it completely offline. If you lose this phrase, your account and all associated assets are permanently unrecoverable. ZKBSecureAuth cannot restore it for you.
        </p>
      </div>

      <div className="bg-dark-900/50 border border-white/10 rounded-xl p-6 mb-8 relative">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {words.map((word, index) => (
            <div key={index} className="flex items-center gap-2 bg-dark-800 rounded-lg px-3 py-2 border border-white/5">
              <span className="text-xs text-gray-500 font-mono w-4">{index + 1}.</span>
              <span className="text-white font-mono font-bold tracking-wider">{word}</span>
            </div>
          ))}
        </div>
        
        <button 
          onClick={handleCopy}
          className="absolute top-4 right-4 p-2 bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors border border-white/10 group"
          title="Copy to clipboard"
        >
          {copied ? <CheckCircle2 className="w-5 h-5 text-cyber-green" /> : <Copy className="w-5 h-5 text-gray-400 group-hover:text-white" />}
        </button>
      </div>

      <button onClick={handleContinue} className="btn-primary flex items-center justify-center gap-2">
        I have securely stored my phrase
      </button>
    </motion.div>
  );
};

export default RecoveryPhraseDisplay;