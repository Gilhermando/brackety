import React, { useState } from 'react';
import { mockAuth } from '../services/mockBackend';
import { User } from '../types';
import { Trophy, ArrowRight } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    try {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 600));
      const user = await mockAuth.login(username);
      onLogin(user);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brackety-black text-brackety-text relative overflow-hidden">
        {/* Decorative BG */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brackety-red opacity-5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="z-10 bg-brackety-panel border border-neutral-800 p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-center mb-8 gap-3">
            <div className="p-3 bg-brackety-red rounded-lg">
                <Trophy className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Brackety</h1>
        </div>
        
        <p className="text-brackety-muted text-center mb-8">
          Create, share, and manage tournament brackets with style.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-neutral-400">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-black border border-neutral-700 rounded-lg px-4 py-3 focus:outline-none focus:border-brackety-red transition-colors text-white placeholder-neutral-600"
              placeholder="Enter your username..."
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brackety-red hover:bg-brackety-darkred text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Entering...' : 'Start Creating'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
        
        <div className="mt-6 text-xs text-center text-neutral-600">
            Powered by Gemini • Secured by Sessions
        </div>
      </div>
    </div>
  );
};
