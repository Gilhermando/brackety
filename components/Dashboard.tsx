import React, { useState, useEffect } from 'react';
import { User, BracketData, UserRole } from '../types';
import { mockDb } from '../services/mockBackend';
import { Plus, Search, LogOut, Loader2, GitGraph, Trash2 } from 'lucide-react';

interface DashboardProps {
  user: User;
  onLogout: () => void;
  onSelectBracket: (bracket: BracketData) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, onSelectBracket }) => {
  const [brackets, setBrackets] = useState<BracketData[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [joinHash, setJoinHash] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBrackets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const loadBrackets = async () => {
    setLoading(true);
    const data = await mockDb.getUserBrackets(user.id);
    setBrackets(data.sort((a, b) => b.updatedAt - a.updatedAt));
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const bracket = await mockDb.createBracket(user, newTitle);
    setBrackets([bracket, ...brackets]);
    setNewTitle('');
    onSelectBracket(bracket);
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinHash.trim()) return;
    setError(null);
    const bracket = await mockDb.getBracketByHash(joinHash.trim().toUpperCase());
    if (bracket) {
      // In a real app, we'd add the user to viewers here if strictly private, 
      // but for this mock, knowing the hash grants access (simulating 'Link Sharing')
      // If we want to persist it in their list, we'd add them as Viewer.
      if (!bracket.permissions[user.id]) {
          bracket.permissions[user.id] = UserRole.VIEWER;
          await mockDb.saveBracket(bracket);
      }
      onSelectBracket(bracket);
    } else {
      setError("Bracket not found with that Session Hash.");
    }
  };
  
  const handleDelete = async (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if(confirm('Are you sure you want to delete this bracket?')) {
          await mockDb.deleteBracket(id);
          await loadBrackets();
      }
  }

  return (
    <div className="min-h-screen bg-brackety-black text-brackety-text">
      <header className="border-b border-neutral-800 bg-brackety-panel px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-xl font-bold flex items-center gap-2">
            <span className="w-3 h-3 bg-brackety-red rounded-full"></span>
            Brackety
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-neutral-400 text-sm">Logged in as <span className="text-white font-semibold">{user.username}</span></span>
          <button onClick={onLogout} className="p-2 hover:bg-neutral-800 rounded-full transition-colors text-neutral-400 hover:text-white">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Actions */}
        <div className="space-y-8">
          <section className="bg-brackety-panel border border-neutral-800 p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Plus size={20} className="text-brackety-red" />
                New Bracket
            </h2>
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                placeholder="Tournament Name..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-black border border-neutral-700 rounded-lg px-4 py-2 text-sm focus:border-brackety-red outline-none"
              />
              <button disabled={!newTitle} className="w-full bg-white text-black font-semibold py-2 rounded-lg hover:bg-neutral-200 disabled:opacity-50 transition-colors">
                Create
              </button>
            </form>
          </section>

          <section className="bg-brackety-panel border border-neutral-800 p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Search size={20} className="text-brackety-red" />
                Join Session
            </h2>
            <form onSubmit={handleJoin} className="space-y-3">
              <input
                type="text"
                placeholder="Enter Session Hash..."
                value={joinHash}
                onChange={(e) => setJoinHash(e.target.value)}
                className="w-full bg-black border border-neutral-700 rounded-lg px-4 py-2 text-sm focus:border-brackety-red outline-none uppercase font-mono"
              />
              <button disabled={!joinHash} className="w-full bg-neutral-800 text-white font-semibold py-2 rounded-lg hover:bg-neutral-700 disabled:opacity-50 transition-colors">
                Load Bracket
              </button>
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
            </form>
          </section>
        </div>

        {/* Right Column: List */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-bold mb-6">Your Brackets</h2>
          {loading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="animate-spin text-brackety-red" size={32} />
            </div>
          ) : brackets.length === 0 ? (
            <div className="text-center p-12 border-2 border-dashed border-neutral-800 rounded-xl text-neutral-500">
              No brackets found. Create one to get started!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {brackets.map((bracket) => (
                <div
                  key={bracket.id}
                  onClick={() => onSelectBracket(bracket)}
                  className="group bg-brackety-panel border border-neutral-800 p-5 rounded-xl cursor-pointer hover:border-brackety-red transition-all hover:shadow-lg hover:shadow-red-900/10 relative"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-neutral-900 rounded-lg group-hover:bg-black transition-colors">
                        <GitGraph size={24} className="text-neutral-400 group-hover:text-brackety-red" />
                    </div>
                    {bracket.permissions[user.id] === UserRole.OWNER && (
                        <button 
                            onClick={(e) => handleDelete(e, bracket.id)}
                            className="text-neutral-600 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                  </div>
                  <h3 className="font-semibold text-lg mb-1 truncate">{bracket.title}</h3>
                  <div className="flex justify-between items-end">
                     <div className="text-xs text-neutral-500 font-mono">
                        #{bracket.hash}
                     </div>
                     <span className={`text-xs px-2 py-1 rounded-full ${
                         bracket.permissions[user.id] === UserRole.OWNER ? 'bg-red-900/30 text-red-400' : 
                         bracket.permissions[user.id] === UserRole.ADMIN ? 'bg-blue-900/30 text-blue-400' : 
                         'bg-neutral-800 text-neutral-400'
                     }`}>
                         {bracket.permissions[user.id] || 'VIEWER'}
                     </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
