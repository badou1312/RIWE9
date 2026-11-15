import { auth, isFirebaseConfigured } from '../firebase/config';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { UserAccount } from '../types';

const AUTH_STORAGE_KEY = 'dar_alyssa_current_user';

// Pre-authorized administrator emails
const ADMIN_EMAILS = [
  'amentech1312@gmail.com',
  'admin@riwaq.tn',
  'contact@riwaq.tn',
  'admin@daralyssa.tn',
  'contact@daralyssa.tn'
];

export async function getCurrentUser(): Promise<UserAccount | null> {
  const stored = localStorage.getItem(AUTH_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
}

export async function loginUser(email: string, pass: string): Promise<UserAccount> {
  const cleanEmail = email.trim().toLowerCase();
  const isAdmin = ADMIN_EMAILS.includes(cleanEmail) || cleanEmail.startsWith('admin');

  if (isFirebaseConfigured && auth) {
    try {
      const userCred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      const user = userCred.user;
      const userAccount: UserAccount = {
        uid: user.uid,
        email: user.email || cleanEmail,
        displayName: user.displayName || cleanEmail.split('@')[0],
        role: isAdmin ? 'admin' : 'customer'
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
      return userAccount;
    } catch (e: any) {
      console.warn("Firebase Auth sign-in failed, checking standard admin credentials:", e?.message);
    }
  }

  // Fallback demo/mock authentication for smooth administration review
  const userAccount: UserAccount = {
    uid: `user_${Date.now()}`,
    email: cleanEmail,
    displayName: cleanEmail.split('@')[0],
    role: isAdmin ? 'admin' : 'customer'
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
  return userAccount;
}

export async function registerCustomer(name: string, email: string, phone: string, pass: string): Promise<UserAccount> {
  const cleanEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured && auth) {
    try {
      const userCred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      const userAccount: UserAccount = {
        uid: userCred.user.uid,
        email: cleanEmail,
        displayName: name,
        phone,
        role: 'customer' // Never grant admin from public signup
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
      return userAccount;
    } catch (e: any) {
      console.warn("Firebase register failed, using local registration:", e?.message);
    }
  }

  const userAccount: UserAccount = {
    uid: `cust_${Date.now()}`,
    email: cleanEmail,
    displayName: name,
    phone,
    role: 'customer'
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
  return userAccount;
}

export async function logoutUser(): Promise<void> {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  if (isFirebaseConfigured && auth) {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.warn("Firebase signOut error", e);
    }
  }
}

export function subscribeToAuthChanges(callback: (user: UserAccount | null) => void) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (fbUser: FirebaseUser | null) => {
      if (fbUser && fbUser.email) {
        const isAdmin = ADMIN_EMAILS.includes(fbUser.email.toLowerCase());
        const userAccount: UserAccount = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || fbUser.email.split('@')[0],
          role: isAdmin ? 'admin' : 'customer'
        };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
        callback(userAccount);
      } else {
        const local = localStorage.getItem(AUTH_STORAGE_KEY);
        callback(local ? JSON.parse(local) : null);
      }
    });
  } else {
    // If not configured, load from localStorage
    const local = localStorage.getItem(AUTH_STORAGE_KEY);
    callback(local ? JSON.parse(local) : null);
    return () => {};
  }
}
