'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  AuthError,
  UserCredential
} from 'firebase/auth';
import { auth, db, UserProfile } from '@/lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp, DocumentData } from 'firebase/firestore';

interface AuthErrorWithCode extends Error {
  code?: string;
  message: string;
}

type AuthFunction<T = void> = (...args: any[]) => Promise<T>;

interface AuthContextType {
  currentUser: User | null;
  user: User | null; // Alias for currentUser for backward compatibility
  userProfile: UserProfile | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (email: string, password: string, displayName: string) => Promise<User>;
  signInWithGoogle: () => Promise<User>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch user profile from Firestore
  const fetchUserProfile = useCallback(async (uid: string) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        const profile: UserProfile = {
          uid: data.uid || uid,
          email: data.email || '',
          displayName: data.displayName || '',
          photoURL: data.photoURL || '',
          phoneNumber: data.phoneNumber || '',
          roles: data.roles || { isLender: false, isRenter: true, isAdmin: false },
          honorScore: data.honorScore || 0,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date()
        };
        setUserProfile(profile);
        return profile;
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setError('Failed to load user profile');
      return null;
    }
  }, []);

  // Initialize auth state listener
  useEffect(() => {
    console.log('Setting up auth state listener');
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user ? 'User logged in' : 'No user');
      setLoading(true);
      setError(null);
      
      try {
        if (user) {
          console.log('Setting current user:', user.uid);
          setCurrentUser(user);
          console.log('Fetching user profile for:', user.uid);
          await fetchUserProfile(user.uid);
          console.log('User profile fetched successfully');
        } else {
          console.log('No user, clearing auth state');
          setCurrentUser(null);
          setUserProfile(null);
        }
      } catch (error) {
        console.error('Error in auth state change:', error);
        setError('Failed to process authentication state');
      } finally {
        console.log('Auth state update complete');
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [fetchUserProfile]);

  // Helper function for error handling
  const withErrorHandling = async <T,>(fn: AuthFunction<T>, errorMessage: string): Promise<T> => {
    try {
      setError(null);
      return await fn();
    } catch (error) {
      const authError = error as AuthErrorWithCode;
      console.error(errorMessage, error);
      setError(authError.message || 'An unexpected error occurred');
      throw error;
    }
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string): Promise<User> => {
    return withErrorHandling<User>(
      async () => {
        setLoading(true);
        try {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          await fetchUserProfile(userCredential.user.uid);
          return userCredential.user;
        } finally {
          setLoading(false);
        }
      },
      'Error signing in:'
    );
  };

  // Sign up with email and password
  const signUp = async (email: string, password: string, displayName: string): Promise<User> => {
    return withErrorHandling<User>(
      async () => {
        setLoading(true);
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          const user = userCredential.user;
          
          const newUserProfile: UserProfile = {
            uid: user.uid,
            email: email,
            displayName: displayName,
            photoURL: user.photoURL || '',
            phoneNumber: user.phoneNumber || '',
            roles: {
              isLender: true,
              isRenter: true,
              isAdmin: false
            },
            honorScore: 100, // Starting score
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          
          await setDoc(doc(db, 'users', user.uid), newUserProfile);
          setUserProfile(newUserProfile);
          
          return user;
        } finally {
          setLoading(false);
        }
      },
      'Error signing up:'
    );
  };

  // Sign in with Google
  const signInWithGoogle = async (): Promise<User> => {
    return withErrorHandling<User>(
      async () => {
        setLoading(true);
        try {
          const provider = new GoogleAuthProvider();
          const result = await signInWithPopup(auth, provider);
          await fetchUserProfile(result.user.uid);
          return result.user;
        } finally {
          setLoading(false);
        }
      },
      'Error signing in with Google:'
    );
  };

  // Sign out
  const signOut = async (): Promise<void> => {
    return withErrorHandling<void>(
      async () => {
        setLoading(true);
        try {
          await firebaseSignOut(auth);
          setCurrentUser(null);
          setUserProfile(null);
        } finally {
          setLoading(false);
        }
      },
      'Error signing out:'
    );
  };

  // Reset password
  const resetPassword = async (email: string): Promise<void> => {
    return withErrorHandling<void>(
      async () => {
        setLoading(true);
        try {
          await sendPasswordResetEmail(auth, email);
        } finally {
          setLoading(false);
        }
      },
      'Error resetting password:'
    );
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const handleResetPassword = async (email: string) => {
    await resetPassword(email);
  };

  const value: AuthContextType = {
    currentUser,
    user: currentUser, // Alias for backward compatibility
    userProfile,
    loading,
    error,
    signIn,
    signUp,
    signInWithGoogle,
    signOut: handleSignOut,
    resetPassword: handleResetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
