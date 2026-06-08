import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Shield, User, Calendar, Phone, Mail, Lock, CheckCircle2, Loader2 } from 'lucide-react';

interface RegisterProps {
  onRegisterSuccess: (recoveryPhrase: string) => void;
}

const Register = ({ onRegisterSuccess }: RegisterProps) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '', uid: '', dob: '', phone: '', email: '', password: '', confirmPassword: '',
  });
  
  const [loading, setLoading] = useState(false);

  const calculatePasswordStrength = (pw: string) => {
    let strength = 0;
    if (pw.length > 7) strength += 1;
    if (/[A-Z]/.test(pw)) strength += 1;
    if (/[0-9]/.test(pw)) strength += 1;
    if (/[^A-Za-z0-9]/.test(pw)) strength += 1;
    return strength;
  };

  const strength = calculatePasswordStrength(formData.password);
  const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-cyber-green', 'bg-emerald-500'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    try {
      setLoading(true);
      const loadingToast = toast.loading('Initializing secure registration...');
      
      const response = await fetch('http://localhost:3001/api/auth/register-full', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      toast.dismiss(loadingToast);
      
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }
      
      toast.success('Registration successful! Generating ZKP keys...');
      
      setTimeout(() => {
        onRegisterSuccess(data.recoveryPhrase);
        navigate('/auth/phrase');
      }, 1500);

    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Registration failed');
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
        <h2 className="text-3xl font-bold text-white mb-2">Create Your ZKB Identity</h2>
        <p className="text-gray-400">Initialize your cryptographic identity</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-gray-500" />
            </div>
            <input type="text" id="fullName" value={formData.fullName} onChange={handleChange} required disabled={loading} placeholder="Full Name" className="glass-input pl-10" />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Shield className="h-5 w-5 text-gray-500" />
            </div>
            <input type="text" id="uid" value={formData.uid} onChange={handleChange} required disabled={loading} placeholder="Global Username (UID)" className="glass-input pl-10" />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-gray-500" />
            </div>
            <input type="date" id="dob" value={formData.dob} onChange={handleChange} required disabled={loading} className="glass-input pl-10 text-gray-400" />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Phone className="h-5 w-5 text-gray-500" />
            </div>
            <input type="tel" id="phone" value={formData.phone} onChange={handleChange} required disabled={loading} placeholder="Phone Number" className="glass-input pl-10" />
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-gray-500" />
          </div>
          <input type="email" id="email" value={formData.email} onChange={handleChange} required disabled={loading} placeholder="Email Address" className="glass-input pl-10" />
        </div>

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-500" />
          </div>
          <input type="password" id="password" value={formData.password} onChange={handleChange} required disabled={loading} placeholder="Master Password" className="glass-input pl-10" />
        </div>

        {formData.password && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-gray-400">Entropy Level</span>
              <span className={`font-bold ${['text-red-500','text-orange-500','text-yellow-500','text-cyber-green','text-emerald-500'][strength]}`}>
                {strengthLabels[strength]}
              </span>
            </div>
            <div className="flex gap-1 h-1.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div key={idx} className={`h-full flex-1 rounded-full transition-colors duration-300 ${idx < strength ? strengthColors[strength] : 'bg-dark-700'}`} />
              ))}
            </div>
          </motion.div>
        )}

        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <CheckCircle2 className="h-5 w-5 text-gray-500" />
          </div>
          <input type="password" id="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required disabled={loading} placeholder="Confirm Password" className="glass-input pl-10" />
        </div>

        <button type="submit" className="btn-primary flex items-center justify-center gap-2 mt-4" disabled={loading}>
          {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Provisioning Node...</> : 'Deploy Identity Node'}
        </button>

        <div className="text-center mt-6">
          <button type="button" onClick={() => navigate('/auth/login')} className="text-sm text-gray-400 hover:text-white transition-colors">
            Already registered? Return to Login
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default Register;