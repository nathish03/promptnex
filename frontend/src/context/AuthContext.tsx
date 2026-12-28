import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import {
  loadLocalSession,
  loadLocalUsers,
  saveLocalSession,
  saveLocalUsers,
} from '../lib/storage';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isFirebaseMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`promptpro:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(`promptpro:${password}`);
}

function mapFirebaseError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please double-check and try again.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    default:
      return (error as Error)?.message || 'Authentication failed. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsub = onAuthStateChanged(auth, (fbUser) => {
        if (fbUser) {
          setUser({
            uid: fbUser.uid,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'PromptNax User',
            email: fbUser.email || '',
            provider: 'firebase',
            createdAt: fbUser.metadata.creationTime || new Date().toISOString(),
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsub;
    }

    const session = loadLocalSession();
    if (session) {
      setUser({
        uid: session.uid,
        displayName: session.displayName,
        email: session.email,
        provider: 'local',
        createdAt: session.createdAt,
      });
    }
    setLoading(false);
  }, []);

  const signup = async (fullName: string, email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });
        setUser({
          uid: cred.user.uid,
          displayName: cleanName,
          email: cleanEmail,
          provider: 'firebase',
          createdAt: new Date().toISOString(),
        });
      } catch (err) {
        throw new Error(mapFirebaseError(err));
      }
      return;
    }

    // Local account fallback when Firebase credentials aren't configured
    const users = loadLocalUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with this email already exists. Please log in.');
    }

    const passwordHash = await hashPassword(password);
    const newUser = {
      uid: crypto.randomUUID ? crypto.randomUUID() : `local-${Date.now()}`,
      displayName: cleanName,
      email: cleanEmail,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    saveLocalUsers([...users, newUser]);

    const { passwordHash: _ignored, ...safeUser } = newUser;
    saveLocalSession(safeUser);
    setUser({ ...safeUser, provider: 'local' });
  };

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        setUser({
          uid: cred.user.uid,
          displayName: cred.user.displayName || cleanEmail.split('@')[0],
          email: cred.user.email || cleanEmail,
          provider: 'firebase',
          createdAt: cred.user.metadata.creationTime || new Date().toISOString(),
        });
      } catch (err) {
        throw new Error(mapFirebaseError(err));
      }
      return;
    }

    const users = loadLocalUsers();
    const match = users.find((u) => u.email === cleanEmail);
    if (!match) {
      throw new Error('No account found with this email. Please sign up first.');
    }
    const candidateHash = await hashPassword(password);
    if (match.passwordHash !== candidateHash) {
      throw new Error('Incorrect password. Please try again.');
    }
    const { passwordHash: _ignored, ...safeUser } = match;
    saveLocalSession(safeUser);
    setUser({ ...safeUser, provider: 'local' });
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      setUser(null);
      return;
    }
    saveLocalSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseMode: isFirebaseConfigured,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
