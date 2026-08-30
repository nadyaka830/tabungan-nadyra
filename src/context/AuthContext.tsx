import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types/index.ts';
import { api, getActiveUserId, setActiveUserId } from '../api/client.ts';

const DEFAULT_USERS: User[] = [
  {
    id: 'usr-nadyaka-001',
    username: 'nadyaka',
    name: 'Nadyaka',
    avatar_color: '#3b82f6',
    avatar_initial: 'N',
  },
  {
    id: 'usr-ara-002',
    username: 'ara',
    name: 'Ara',
    avatar_color: '#ec4899',
    avatar_initial: 'A',
  },
];

interface AuthContextType {
  user: User;
  allUsers: User[];
  isLoading: boolean;
  switchUser: (userId: string) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allUsers, setAllUsers] = useState<User[]>(DEFAULT_USERS);
  const [activeId, setActiveId] = useState<string>(getActiveUserId());
  const [isLoading, setIsLoading] = useState(false);

  const activeUser = allUsers.find((u) => u.id === activeId) || allUsers[0] || DEFAULT_USERS[0];

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.getMe();
      if (res.allUsers && res.allUsers.length > 0) {
        setAllUsers(res.allUsers);
      }
    } catch {
      // fallback to default users
      setAllUsers(DEFAULT_USERS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const switchUser = (userId: string) => {
    setActiveId(userId);
    setActiveUserId(userId);
  };

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        allUsers,
        isLoading,
        switchUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

