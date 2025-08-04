'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import {
  loginWithEmail,
  registerWithEmail,
  logoutUser,
  onAuthStateChange,
} from '@/lib/firebase-auth';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { toast } from 'sonner';

// Define a simpler context type
const AuthContext = createContext<any>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check user on load
  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (user) => {
      setUser(user);

      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Login function
  const login = async (email: string, password: string) => {
    try {
      const { user, error } = await loginWithEmail(email, password);
      if (error) {
        toast.error(error);
        return { user: null, error };
      }
      if (user) {
        const snap = await getDoc(doc(db, 'users', user.uid));
        const userRole = snap.data()?.role;
        toast.success('Successfully logged in!');
        // redirect based on role
        router.push(userRole === 'admin' ? '/admin' : userRole === 'staff' ? '/staff' : '/user');
      }
      return { user, error: null };
    } catch (error: any) {
      toast.error(error.message || 'Failed to login');
      return { user: null, error: error.message };
    }
  };

  // Register function
  const register = async (email: string, password: string, name: string, role: string) => {
    try {
      const result = await registerWithEmail(email, password, name, role);
      if (result.error) {
        toast.error(result.error);
        return result;
      }
      if (result.user) {
        toast.success('Successfully registered! Please log in.');
        router.push('/login');
      }
      return result;
    } catch (error: any) {
      toast.error(error.message || 'Failed to register');
      return { user: null, error: error.message };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
      setRole(null);
      toast.success('Successfully logged out!');
      router.push('/auth/login');
    } catch (error: any) {
      toast.error(error.message || 'Failed to logout');
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, role, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use auth context
export function useAuth() {
  return useContext(AuthContext);
}
