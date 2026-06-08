import { motion } from 'framer-motion';
import { Shield, Activity, Fingerprint, Lock, CheckCircle2 } from 'lucide-react';

interface DashboardProps {
  uid: string;
}

const Dashboard = ({ uid }: DashboardProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Node Overview</h1>
        <p className="text-gray-400">Welcome back, cryptographic node <span className="text-cyber-blue font-mono">{uid}</span>.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Status Card */}
        <div className="glass-panel p-6 flex items-start gap-4 border-l-4 border-l-cyber-green">
          <div className="p-3 bg-cyber-green/10 rounded-lg">
            <CheckCircle2 className="w-6 h-6 text-cyber-green" />
          </div>
          <div>
            <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">Network Status</h3>
            <div className="text-2xl font-bold text-white">Online & Secure</div>
          </div>
        </div>

        {/* Protection Card */}
        <div className="glass-panel p-6 flex items-start gap-4 border-l-4 border-l-cyber-blue">
          <div className="p-3 bg-cyber-blue/10 rounded-lg">
            <Shield className="w-6 h-6 text-cyber-blue" />
          </div>
          <div>
            <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">Active Protection</h3>
            <div className="text-2xl font-bold text-white">ZK-SNARK</div>
          </div>
        </div>

        {/* Threat Card */}
        <div className="glass-panel p-6 flex items-start gap-4 border-l-4 border-l-cyber-purple">
          <div className="p-3 bg-cyber-purple/10 rounded-lg">
            <Activity className="w-6 h-6 text-cyber-purple" />
          </div>
          <div>
            <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">Threat Level</h3>
            <div className="text-2xl font-bold text-white">Low</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Identity Details */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
            <Fingerprint className="w-5 h-5 text-cyber-blue" />
            <h2 className="text-xl font-bold text-white">Identity Details</h2>
          </div>
          
          <div className="space-y-4">
            <div className="bg-dark-900/50 p-4 rounded-lg border border-white/5 flex items-center justify-between">
              <span className="text-gray-400 font-mono text-sm">UID</span>
              <span className="text-white font-mono">{uid}</span>
            </div>
            <div className="bg-dark-900/50 p-4 rounded-lg border border-white/5 flex items-center justify-between">
              <span className="text-gray-400 font-mono text-sm">Auth Method</span>
              <span className="text-white font-mono flex items-center gap-2"><Lock className="w-3 h-3 text-cyber-green"/> Poseidon Hash</span>
            </div>
            <div className="bg-dark-900/50 p-4 rounded-lg border border-white/5 flex items-center justify-between">
              <span className="text-gray-400 font-mono text-sm">Last Sync</span>
              <span className="text-white font-mono">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        {/* Recent Activity Mock */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
            <Activity className="w-5 h-5 text-cyber-purple" />
            <h2 className="text-xl font-bold text-white">Recent Telemetry</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 flex-shrink-0 w-2 h-2 rounded-full bg-cyber-green shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
              <div>
                <p className="text-sm text-gray-300">Successful ZKP authentication</p>
                <p className="text-xs text-gray-500 font-mono mt-1">2 minutes ago • 127.0.0.1</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 flex-shrink-0 w-2 h-2 rounded-full bg-cyber-blue shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
              <div>
                <p className="text-sm text-gray-300">Identity matrix synchronized</p>
                <p className="text-xs text-gray-500 font-mono mt-1">24 hours ago • Immutable Ledger</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 flex-shrink-0 w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.8)]"></div>
              <div>
                <p className="text-sm text-gray-300">New device fingerprint recorded</p>
                <p className="text-xs text-gray-500 font-mono mt-1">2 days ago • Unknown Location</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;