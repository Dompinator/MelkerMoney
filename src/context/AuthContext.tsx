import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { PRESET_PORTRAITS, sanitizeSuggestedUsername } from '../lib/validation';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileLoading: boolean;
  signingIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (data: { username: string; bio: string; pfpUrl: string }) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadOrBootstrapProfile = useCallback(async (firebaseUser: User) => {
    setProfileLoading(true);
    const profilePath = `profiles/${firebaseUser.uid}`;
    try {
      const ref = doc(db, 'profiles', firebaseUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      } else {
        const defaultPfp =
          firebaseUser.photoURL && firebaseUser.photoURL.startsWith('https://')
            ? firebaseUser.photoURL.slice(0, 480)
            : PRESET_PORTRAITS[0].url;
        const initialProfile = {
          uid: firebaseUser.uid,
          username: sanitizeSuggestedUsername(firebaseUser.displayName, firebaseUser.email),
          bio: 'Official MelkerMoney visionary. Currently diversifying into vibes.',
          pfpUrl: defaultPfp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(ref, initialProfile);
        const createdSnap = await getDoc(ref);
        if (createdSnap.exists()) {
          setProfile(createdSnap.data() as UserProfile);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, profilePath);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          await loadOrBootstrapProfile(nextUser);
        } catch (err) {
          console.error(err);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadOrBootstrapProfile]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed.';
      if (message.includes('unauthorized-domain')) {
        setAuthError(
          `Domain "${window.location.hostname}" needs to be added to Firebase Console -> Authentication -> Settings -> Authorized domains.`
        );
      } else if (!message.includes('popup-closed-by-user')) {
        setAuthError(message);
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setProfile(null);
  }, []);

  const saveProfile = useCallback(
    async (data: { username: string; bio: string; pfpUrl: string }) => {
      if (!user) {
        throw new Error('You must be signed in to update your profile.');
      }
      const profilePath = `profiles/${user.uid}`;
      const ref = doc(db, 'profiles', user.uid);
      try {
        if (profile) {
          await updateDoc(ref, {
            username: data.username,
            bio: data.bio,
            pfpUrl: data.pfpUrl,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            uid: user.uid,
            username: data.username,
            bio: data.bio,
            pfpUrl: data.pfpUrl,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        const updatedSnap = await getDoc(ref);
        if (updatedSnap.exists()) {
          setProfile(updatedSnap.data() as UserProfile);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, profilePath);
      }
    },
    [user, profile]
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await loadOrBootstrapProfile(user);
  }, [user, loadOrBootstrapProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        profileLoading,
        signingIn,
        authError,
        signInWithGoogle,
        signOut,
        saveProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
