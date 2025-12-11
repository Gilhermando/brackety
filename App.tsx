import React, { useState, useEffect } from 'react';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { Editor } from './components/Editor/Editor';
import { User, BracketData } from './types';
import { mockAuth } from './services/mockBackend';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeBracket, setActiveBracket] = useState<BracketData | null>(null);

  // Simple session persistence for "reload" safety
  useEffect(() => {
    const savedUser = localStorage.getItem('brackety_current_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('brackety_current_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    setActiveBracket(null);
    localStorage.removeItem('brackety_current_user');
  };

  const handleSelectBracket = (bracket: BracketData) => {
    setActiveBracket(bracket);
  };

  const handleCloseEditor = () => {
    setActiveBracket(null);
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  if (activeBracket) {
    return (
      <Editor 
        user={user} 
        bracket={activeBracket} 
        onClose={handleCloseEditor} 
      />
    );
  }

  return (
    <Dashboard 
      user={user} 
      onLogout={handleLogout} 
      onSelectBracket={handleSelectBracket} 
    />
  );
};

export default App;
