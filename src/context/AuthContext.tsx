import React, { createContext, useCallback, useContext, useState } from 'react';
import { DEMO_ACCOUNTS } from '../data/mockData';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '../services/storage';
import { UserProfile, UserRole } from '../types';

interface RegisterInput {
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  location: string;
  bio: string;
  skills: string[];
  focusAreas: string[];
}

interface AuthContextValue {
  user: UserProfile | null;
  allUsers: UserProfile[];
  isAuthenticated: boolean;
  loginWithDemo: (roleGroupOrId: string) => UserProfile;
  loginWithEmail: (email: string, password: string) => { ok: boolean; error?: string; user?: UserProfile };
  registerDemoAccount: (input: RegisterInput) => UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => {
    const stored = readStorage<UserProfile[]>(STORAGE_KEYS.users, DEMO_ACCOUNTS);
    const existingIds = new Set(stored.map((u) => u.id));
    const missing = DEMO_ACCOUNTS.filter((d) => !existingIds.has(d.id));
    return missing.length > 0 ? [...stored, ...missing] : stored;
  });
  const [user, setUser] = useState<UserProfile | null>(() =>
    readStorage<UserProfile | null>(STORAGE_KEYS.session, null),
  );

  const persistUsers = useCallback((next: UserProfile[]) => {
    setAllUsers(next);
    writeStorage(STORAGE_KEYS.users, next);
  }, []);

  const persistSession = useCallback((next: UserProfile | null) => {
    setUser(next);
    if (next) {
      writeStorage(STORAGE_KEYS.session, next);
    } else {
      removeStorage(STORAGE_KEYS.session);
    }
  }, []);

  const loginWithDemo = useCallback(
    (accountId: string) => {
      const found =
        allUsers.find((u) => u.id === accountId) ??
        DEMO_ACCOUNTS.find((u) => u.id === accountId) ??
        DEMO_ACCOUNTS[0];
      persistSession(found);
      return found;
    },
    [allUsers, persistSession],
  );

  const loginWithEmail = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !normalized.includes('@')) {
        return { ok: false, error: 'Enter a valid email address.' };
      }
      if (password.trim().length < 4) {
        return { ok: false, error: 'Enter at least 4 characters for the demo password.' };
      }
      const existing = allUsers.find((u) => u.email.toLowerCase() === normalized);
      if (existing) {
        persistSession(existing);
        return { ok: true, user: existing };
      }
      return {
        ok: false,
        error: 'No demo account matches that email. Use a one-click demo account or select Get Started.',
      };
    },
    [allUsers, persistSession],
  );

  const registerDemoAccount = useCallback(
    (input: RegisterInput) => {
      const completenessFields = [
        input.name,
        input.organization,
        input.location,
        input.bio,
        input.skills.length > 0 ? 'yes' : '',
        input.focusAreas.length > 0 ? 'yes' : '',
      ];
      const filled = completenessFields.filter(Boolean).length;
      const profileCompletion = Math.max(45, Math.round((filled / completenessFields.length) * 100));

      const created: UserProfile = {
        id: `user-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        role: input.role,
        organization: input.organization.trim() || 'Independent',
        location: input.location.trim() || 'Global',
        bio: input.bio.trim(),
        skills: input.skills,
        focusAreas: input.focusAreas,
        profileCompletion,
        isDemo: true,
        onboardingCompleted: true,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      const nextUsers = [created, ...allUsers.filter((u) => u.email !== created.email)];
      persistUsers(nextUsers);
      persistSession(created);
      return created;
    },
    [allUsers, persistSession, persistUsers],
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      if (!user) return;
      const merged: UserProfile = { ...user, ...patch };
      const fields = [
        merged.name,
        merged.organization,
        merged.location,
        merged.bio,
        merged.skills.length > 0 ? 'yes' : '',
        merged.focusAreas.length > 0 ? 'yes' : '',
      ];
      merged.profileCompletion = Math.min(
        100,
        Math.max(40, Math.round((fields.filter(Boolean).length / fields.length) * 100)),
      );
      persistSession(merged);
      persistUsers(allUsers.map((u) => (u.id === merged.id ? merged : u)));
    },
    [allUsers, persistSession, persistUsers, user],
  );

  const logout = useCallback(() => {
    persistSession(null);
  }, [persistSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        allUsers,
        isAuthenticated: Boolean(user),
        loginWithDemo,
        loginWithEmail,
        registerDemoAccount,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
