import { BracketData, User, UserRole } from '../types';

// In-memory simulation of a database. 
// Uses localStorage to persist across reloads for the same browser to enhance demo quality.

const USERS_KEY = 'brackety_users';
const BRACKETS_KEY = 'brackety_brackets';

const load = <T>(key: string, defaultVal: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultVal;
};

const save = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const mockAuth = {
  login: async (username: string): Promise<User> => {
    const users = load<User[]>(USERS_KEY, []);
    let user = users.find(u => u.username === username);
    if (!user) {
      user = { id: crypto.randomUUID(), username };
      users.push(user);
      save(USERS_KEY, users);
    }
    return user;
  },
  
  getAllUsers: async (): Promise<User[]> => {
      return load<User[]>(USERS_KEY, []);
  }
};

export const mockDb = {
  createBracket: async (user: User, title: string): Promise<BracketData> => {
    const brackets = load<BracketData[]>(BRACKETS_KEY, []);
    const newBracket: BracketData = {
      id: crypto.randomUUID(),
      hash: Math.random().toString(36).substring(2, 10).toUpperCase(),
      title,
      nodes: [],
      edges: [],
      ownerId: user.id,
      permissions: { [user.id]: UserRole.OWNER },
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    brackets.push(newBracket);
    save(BRACKETS_KEY, brackets);
    return newBracket;
  },

  getBracketByHash: async (hash: string): Promise<BracketData | null> => {
    const brackets = load<BracketData[]>(BRACKETS_KEY, []);
    return brackets.find(b => b.hash === hash) || null;
  },

  saveBracket: async (bracket: BracketData): Promise<void> => {
    const brackets = load<BracketData[]>(BRACKETS_KEY, []);
    const index = brackets.findIndex(b => b.id === bracket.id);
    if (index !== -1) {
      brackets[index] = { ...bracket, updatedAt: Date.now() };
      save(BRACKETS_KEY, brackets);
    }
  },
  
  deleteBracket: async (id: string): Promise<void> => {
      let brackets = load<BracketData[]>(BRACKETS_KEY, []);
      brackets = brackets.filter(b => b.id !== id);
      save(BRACKETS_KEY, brackets);
  },

  getUserBrackets: async (userId: string): Promise<BracketData[]> => {
    const brackets = load<BracketData[]>(BRACKETS_KEY, []);
    // Return brackets where user is owner or has any permission
    return brackets.filter(b => b.permissions[userId] !== undefined);
  }
};
