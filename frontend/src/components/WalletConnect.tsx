import { useState } from 'react';
import { useWeb3 } from '../utils/Web3Context';
import { motion } from 'framer-motion';
import { Wallet, Unplug, Globe, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export const WalletConnect = () => {
  const { isConnected, account, connect, disconnect } = useWeb3();
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      await connect();
      toast.success('Wallet connected to network');
    } catch (ex) {
      console.error(ex);
      toast.error('Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    try {
      disconnect();
      toast.success('Wallet disconnected');
    } catch (ex) {
      console.error(ex);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div className="mb-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-cyber-blue/10 border border-cyber-blue/20 flex items-center justify-center mx-auto mb-4">
          <Wallet className="w-8 h-8 text-cyber-blue" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Web3 Gateway</h1>
        <p className="text-gray-400">Connect your Ethereum wallet to interact with ZKBSecureAuth smart contracts.</p>
      </div>

      <div className="glass-panel p-8 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <Globe className={`w-6 h-6 ${isConnected ? 'text-cyber-green' : 'text-gray-500'}`} />
            <div>
              <h3 className="font-bold text-white">Network Status</h3>
              <p className="text-sm text-gray-400">{isConnected ? 'Connected to Provider' : 'Disconnected'}</p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-mono border ${isConnected ? 'bg-cyber-green/10 border-cyber-green/30 text-cyber-green' : 'bg-red-500/10 border-red-500/30 text-red-500'}`}>
            {isConnected ? 'ONLINE' : 'OFFLINE'}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-dark-900/50 rounded-lg p-4 border border-white/5">
            <label className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1 block">Active Address</label>
            <div className="font-mono text-cyber-blue break-all">
              {isConnected && account ? account : '0x0000000000000000000000000000000000000000'}
            </div>
          </div>

          <div className="flex justify-center pt-4">
            {isConnected ? (
              <button onClick={handleDisconnect} className="btn-secondary flex items-center justify-center gap-2 max-w-xs text-red-400 hover:text-red-300 hover:border-red-400/30">
                <Unplug className="w-5 h-5" /> Disconnect Wallet
              </button>
            ) : (
              <button onClick={handleConnect} disabled={isConnecting} className="btn-primary flex items-center justify-center gap-2 max-w-xs">
                {isConnecting ? <><RefreshCw className="w-5 h-5 animate-spin" /> Connecting...</> : <><Wallet className="w-5 h-5" /> Connect MetaMask</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};