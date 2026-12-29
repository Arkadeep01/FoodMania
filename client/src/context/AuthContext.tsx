import React, { createContext, useCallback, useContext, useState } from 'react';
import type { AuthRole, AuthUser } from '../types';

export const PRESET_STAFF_USERS: Record<AuthRole, AuthUser> = {
  manager: {
    id: 'usr-elena',
    name: 'Elena Vance',
    email: 'elena.vance@tastyfoods.com',
    title: 'General Manager',
    role: 'manager',
    station: 'Downtown Flagship',
  },
  staff: {
    id: 'usr-matteo',
    name: 'Matteo R.',
    email: 'matteo.r@tastyfoods.com',
    title: 'Floor Lead & Pass',
    role: 'staff',
    station: 'Station POS-02',
  },
};

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, pin: string, role?: AuthRole) => { ok: boolean; error?: string };
  loginAsPreset: (role: AuthRole) => AuthUser;
  logout: () => void;
}

const STORAGE_KEY = 'tasty_foods_auth_user_v1';

function readStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && parsed.id && parsed.role) return parsed;
    return null;
  } catch {
    return null;
  }
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());

  const persistUser = useCallback((next: AuthUser | null) => {
    setUser(next);
    try {
      if (next) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, []);

  const login = useCallback(
    (email: string, pin: string, roleHint?: AuthRole) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return { ok: false, error: 'Please enter a valid Tasty Foods staff email address.' };
      }
      if (pin.trim().length < 4) {
        return { ok: false, error: 'Staff PIN / password must be at least 4 characters.' };
      }
      const chosenRole: AuthRole =
        roleHint ?? (normalizedEmail.includes('elena') || normalizedEmail.includes('manager') ? 'manager' : 'staff');
      const preset = PRESET_STAFF_USERS[chosenRole];
      const nextUser: AuthUser = {
        ...preset,
        email: normalizedEmail,
      };
      persistUser(nextUser);
      return { ok: true };
    },
    [persistUser]
  );

  const loginAsPreset = useCallback(
    (role: AuthRole) => {
      const preset = PRESET_STAFF_USERS[role];
      persistUser(preset);
      return preset;
    },
    [persistUser]
  );

  const logout = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        loginAsPreset,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used inside AuthProvider');
  }
  return ctx;
}
