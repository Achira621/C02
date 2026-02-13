import React, { useState } from 'react';
import { Button, Card, Input, Logo } from '../components/UI';
import { UserRole } from '../types';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export const AuthPage: React.FC<{ onLogin: (token: string, user: any) => void }> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('msme');
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      // For demo purposes, we might register if login fails or just try login
      // Simulating a "Connect" flow that works for both or just Login
      // Real app: Login
      const res = await api.login({ email, password });
      onLogin(res.token, res.user);
      toast.success('System Access Granted');
    } catch (err: any) {
      console.error(err);
      toast.error('Access Denied: Invalid Credentials');

      // FALLBACK FOR DEMO IF API IS NOT READY (remove in prod)
      if (import.meta.env.DEV) {
        console.warn("Using Demo Fallback");
        onLogin('demo-token', {
          id: '1',
          name: 'Demo User',
          role: selectedRole,
          balance: 50000,
          carbonCredits: 120
        });
        toast.success('Demo Mode Active');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-black">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-nothing-red/10 blur-[120px] rounded-full"></div>
      </div>

      <Card className="w-full max-w-md relative z-10 p-8 border-nothing-red/20 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="text-center mb-8">
          <Logo className="justify-center mb-4 text-4xl" />
          <p className="text-gray-400">Sign in to access the decentralized marketplace.</p>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-2 bg-nothing-gray/20 p-1 rounded-lg border border-white/5">
            {(['msme', 'validator', 'buyer'] as UserRole[]).map((role) => (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={`py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${selectedRole === role
                    ? 'bg-nothing-red text-white shadow-lg'
                    : 'text-gray-500 hover:text-white'
                  }`}
              >
                {role}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <Button className="w-full" size="lg" onClick={handleLogin} isLoading={isLoading}>
            Access Dashboard
          </Button>

          <div className="text-center text-xs text-gray-500 mt-4">
            By connecting, you agree to the <a href="#" className="text-nothing-red hover:underline">Terms of Service</a>.
          </div>
        </div>
      </Card>
    </div>
  );
};
