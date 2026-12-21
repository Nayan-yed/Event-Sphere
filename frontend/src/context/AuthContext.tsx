import React, { createContext, useContext, useEffect, useState } from 'react';
import { DemoUser, UserRole } from '../types';

const STORAGE_KEY = 'eventsphere_demo_user_v1';

const PRESET_PROFILES: Record<UserRole, DemoUser> = {
  attendee: {
    role: 'attendee',
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
  },
  organizer: {
    role: 'organizer',
    name: 'EventSphere Host',
    email: 'organizer@eventsphere.demo',
  },
};

interface AuthContextValue {
  user: DemoUser;
  switchRole: (role: UserRole) => void;
  updateProfile: (updates: Partial<DemoUser>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DemoUser>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DemoUser;
        if (parsed.role === 'attendee' || parsed.role === 'organizer') {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return PRESET_PROFILES.attendee;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage write errors
    }
  }, [user]);

  const switchRole = (role: UserRole) => {
    setUser(PRESET_PROFILES[role]);
  };

  const updateProfile = (updates: Partial<DemoUser>) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  return (
    <AuthContext.Provider value={{ user, switchRole, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
