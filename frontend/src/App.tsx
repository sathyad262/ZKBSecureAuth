import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Web3Provider } from './utils/Web3Context';

// Layouts
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Pages
import { Landing } from './pages/Landing';
import Register from './components/Register';
import Login from './components/Login';
import Recovery from './components/Recovery';
import RecoveryPhraseDisplay from './components/RecoveryPhraseDisplay';
import Dashboard from './components/Dashboard';

// Mock UI Pages for un-implemented logic
import { WalletConnect } from './components/WalletConnect';
// We will replace these with real pages shortly

function App() {
  const [uid, setUid] = useState<string>('');
  const [recoveryPhrase, setRecoveryPhrase] = useState<string>('');

  const handleLogout = () => {
    setUid('');
  };

  return (
    <Web3Provider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: {
            background: '#1c1f2e',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
          }
        }} />
        
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<Landing />} />

          {/* Authentication Flow */}
          <Route path="/auth" element={<AuthLayout />}>
            <Route path="login" element={
              <Login 
                onLoginSuccess={(id) => setUid(id)} 
                onForgotUID={() => {}} // Will navigate via route internally
              />
            } />
            <Route path="register" element={
              <Register 
                onRegisterSuccess={(phrase) => setRecoveryPhrase(phrase)} 
              />
            } />
            <Route path="recovery" element={
              <Recovery 
                onRecoverySuccess={(id) => setUid(id)} 
                onCancel={() => {}}
              />
            } />
            <Route path="phrase" element={
              <RecoveryPhraseDisplay 
                recoveryPhrase={recoveryPhrase} 
                onContinue={() => {}} 
              />
            } />
          </Route>

          {/* Protected Dashboard Area */}
          <Route path="/dashboard" element={<DashboardLayout onLogout={handleLogout} />}>
            <Route index element={uid ? <Dashboard uid={uid} /> : <Navigate to="/auth/login" />} />
            <Route path="wallet" element={<WalletConnect />} />
            <Route path="analytics" element={<div className="glass-panel p-8 text-center text-gray-400">Security Analytics Dashboard UI (Under Construction)</div>} />
            <Route path="logs" element={<div className="glass-panel p-8 text-center text-gray-400">Activity Logs UI (Under Construction)</div>} />
            <Route path="profile" element={<div className="glass-panel p-8 text-center text-gray-400">User Profile UI (Under Construction)</div>} />
            <Route path="settings" element={<div className="glass-panel p-8 text-center text-gray-400">Platform Settings UI (Under Construction)</div>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Web3Provider>
  );
}

export default App;