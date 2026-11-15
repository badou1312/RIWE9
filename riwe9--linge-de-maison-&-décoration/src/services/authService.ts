import { auth, db, isFirebaseConfigured, handleFirestoreError, OperationType } from '../firebase/config';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { UserAccount, AdminCredential } from '../types';

const AUTH_STORAGE_KEY = 'dar_alyssa_current_user';
const ADMIN_CREDS_STORAGE_KEY = 'riwaq_admin_credentials';

// Pre-authorized primary administrator emails
export const ADMIN_EMAILS = [
  'amentech1312@gmail.com',
  'admin@riwaq.tn',
  'contact@riwaq.tn',
  'admin@daralyssa.tn',
  'contact@daralyssa.tn'
];

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export function isFirebaseSessionActive(): boolean {
  return Boolean(isFirebaseConfigured && auth?.currentUser);
}

export async function hashPassword(plain: string): Promise<string> {
  const text = plain;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(`riwaq_salt_2026:${text}`);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash if crypto.subtle unavailable
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return `${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
}

function getLocalAdminCredentialsSync(): AdminCredential[] {
  try {
    const raw = localStorage.getItem(ADMIN_CREDS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setLocalAdminCredentialsSync(creds: AdminCredential[]): void {
  localStorage.setItem(ADMIN_CREDS_STORAGE_KEY, JSON.stringify(creds));
}

function cleanFirestoreObject<T extends Record<string, any>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

export async function getAdminCredentials(): Promise<AdminCredential[]> {
  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      const snap = await getDocs(collection(db, 'adminCredentials'));
      const list: AdminCredential[] = [];
      snap.forEach((d) => list.push(d.data() as AdminCredential));
      if (list.length > 0) {
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setLocalAdminCredentialsSync(list);
        return list;
      }
    } catch {
      // Fall back to local cache if user logged in via secondary local credential
    }
  }
  return getLocalAdminCredentialsSync();
}

export async function saveAdminCredential(input: {
  id?: string;
  label: string;
  identifier: string;
  password?: string;
  allowGoogleAuth: boolean;
  isActive: boolean;
}): Promise<AdminCredential> {
  const cleanLabel = input.label.trim();
  const cleanIdentifier = input.identifier.trim().toLowerCase();

  if (!cleanLabel) {
    throw new Error("Veuillez saisir un nom ou libellé pour cet accès.");
  }
  if (!cleanIdentifier || cleanIdentifier.length < 3) {
    throw new Error("L'email ou identifiant doit contenir au moins 3 caractères.");
  }
  if (isAdminEmail(cleanIdentifier)) {
    throw new Error("Cet email fait déjà partie des administrateurs principaux.");
  }

  const existingList = getLocalAdminCredentialsSync();
  const duplicate = existingList.find(
    (c) => c.identifier.toLowerCase() === cleanIdentifier && c.id !== input.id
  );
  if (duplicate) {
    throw new Error("Un accès administrateur avec cet identifiant existe déjà.");
  }

  const prev = input.id ? existingList.find((c) => c.id === input.id) : undefined;
  let passwordHash = prev?.passwordHash;
  if (input.password && input.password.trim().length > 0) {
    if (input.password.trim().length < 4) {
      throw new Error("Le mot de passe doit contenir au moins 4 caractères.");
    }
    passwordHash = await hashPassword(input.password.trim());
  }

  const isEmailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanIdentifier);
  if (!passwordHash && !(input.allowGoogleAuth && isEmailFormat)) {
    throw new Error("Veuillez définir un mot de passe (ou activer la connexion Google avec un email valide).");
  }

  const cred: AdminCredential = {
    id: input.id || `adm_${Date.now()}`,
    label: cleanLabel,
    identifier: cleanIdentifier,
    passwordHash,
    allowGoogleAuth: Boolean(input.allowGoogleAuth && isEmailFormat),
    isActive: input.isActive,
    createdAt: prev?.createdAt || new Date().toISOString(),
    createdBy: auth?.currentUser?.email || prev?.createdBy || 'admin',
  };

  const nextList = prev
    ? existingList.map((c) => (c.id === cred.id ? cred : c))
    : [cred, ...existingList];
  setLocalAdminCredentialsSync(nextList);

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await setDoc(doc(db, 'adminCredentials', cred.id), cleanFirestoreObject(cred));
      if (isEmailFormat) {
        if (cred.allowGoogleAuth && cred.isActive) {
          await setDoc(doc(db, 'adminEmails', cleanIdentifier), cleanFirestoreObject({
            email: cleanIdentifier,
            label: cred.label,
            addedAt: cred.createdAt,
            addedBy: cred.createdBy || 'admin',
          }));
        } else {
          await deleteDoc(doc(db, 'adminEmails', cleanIdentifier)).catch(() => {});
        }
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `adminCredentials/${cred.id}`);
    }
  }

  return cred;
}

export async function toggleAdminCredential(cred: AdminCredential): Promise<AdminCredential> {
  return saveAdminCredential({
    id: cred.id,
    label: cred.label,
    identifier: cred.identifier,
    allowGoogleAuth: cred.allowGoogleAuth,
    isActive: !cred.isActive,
  });
}

export async function deleteAdminCredential(cred: AdminCredential): Promise<void> {
  const nextList = getLocalAdminCredentialsSync().filter((c) => c.id !== cred.id);
  setLocalAdminCredentialsSync(nextList);

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await deleteDoc(doc(db, 'adminCredentials', cred.id));
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cred.identifier)) {
        await deleteDoc(doc(db, 'adminEmails', cred.identifier.toLowerCase())).catch(() => {});
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `adminCredentials/${cred.id}`);
    }
  }
}

export async function checkIsAuthorizedAdminAsync(fbUser: FirebaseUser | null): Promise<boolean> {
  const email = fbUser?.email?.trim().toLowerCase();
  if (!fbUser || !email || !fbUser.emailVerified) return false;
  if (isAdminEmail(email)) return true;

  const localCred = getLocalAdminCredentialsSync().find(
    (c) => c.identifier.toLowerCase() === email && c.allowGoogleAuth && c.isActive
  );
  if (localCred) return true;

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'adminEmails', email));
      if (snap.exists()) return true;
    } catch {
      // Ignore lookup error if doc doesn't exist or offline
    }
  }
  return false;
}

export async function getCurrentUser(): Promise<UserAccount | null> {
  const fbUser = isFirebaseConfigured ? auth?.currentUser : null;
  const fbEmail = fbUser?.email;
  if (fbUser && fbEmail) {
    const isAdmin = await checkIsAuthorizedAdminAsync(fbUser);
    const account: UserAccount = {
      uid: fbUser.uid,
      email: fbEmail,
      displayName: fbUser.displayName || fbEmail.split('@')[0],
      role: isAdmin ? 'admin' : 'customer',
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(account));
    return account;
  }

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

const LOCAL_ADMIN_PASS_KEY = 'riwaq_admin_pass';
const DEFAULT_LOCAL_ADMIN_PASS = 'Riwaq@2026';

export function getLocalAdminPassword(): string {
  return localStorage.getItem(LOCAL_ADMIN_PASS_KEY) || DEFAULT_LOCAL_ADMIN_PASS;
}

export function setLocalAdminPassword(newPass: string): void {
  if (newPass.trim().length >= 4) {
    localStorage.setItem(LOCAL_ADMIN_PASS_KEY, newPass.trim());
  }
}

export async function loginWithGoogle(): Promise<UserAccount> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase Authentification n'est pas actif.");
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const userCred = await signInWithPopup(auth, provider);
  const user = userCred.user;
  const email = user.email || '';
  const isAdmin = await checkIsAuthorizedAdminAsync(user);

  const userAccount: UserAccount = {
    uid: user.uid,
    email,
    displayName: user.displayName || email.split('@')[0],
    role: isAdmin ? 'admin' : 'customer',
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
  return userAccount;
}

export async function loginUser(emailOrIdentifier: string, pass: string): Promise<UserAccount> {
  const cleanIdentifier = emailOrIdentifier.trim().toLowerCase();
  const isPrimaryAdmin = isAdminEmail(cleanIdentifier);

  // 1. Check custom additional admin credentials first
  const customCred = getLocalAdminCredentialsSync().find(
    (c) => c.identifier.toLowerCase() === cleanIdentifier
  );
  if (customCred) {
    if (!customCred.isActive) {
      throw new Error("Cet accès administrateur a été désactivé.");
    }
    if (!customCred.passwordHash) {
      throw new Error("Cet accès utilise la connexion Google. Cliquez sur « Continuer avec Google ».");
    }
    const inputHash = await hashPassword(pass.trim());
    if (inputHash !== customCred.passwordHash) {
      throw new Error("Mot de passe administrateur incorrect.");
    }
    const adminAccount: UserAccount = {
      uid: customCred.id,
      email: customCred.identifier,
      displayName: customCred.label || customCred.identifier,
      role: 'admin',
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(adminAccount));
    return adminAccount;
  }

  // 2. Try Firebase Email/Password if configured and input looks like email
  if (isFirebaseConfigured && auth && cleanIdentifier.includes('@')) {
    try {
      const userCred = await signInWithEmailAndPassword(auth, cleanIdentifier, pass);
      const user = userCred.user;
      const verifiedAdmin = await checkIsAuthorizedAdminAsync(user);
      const userAccount: UserAccount = {
        uid: user.uid,
        email: user.email || cleanIdentifier,
        displayName: user.displayName || cleanIdentifier.split('@')[0],
        role: verifiedAdmin ? 'admin' : 'customer'
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
      return userAccount;
    } catch (e: any) {
      const code = e?.code || '';
      if (isPrimaryAdmin && (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/too-many-requests')) {
        throw new Error("Email ou mot de passe administrateur incorrect.");
      }
      if (!isPrimaryAdmin && code !== 'auth/operation-not-allowed') {
        throw new Error("Identifiant ou mot de passe incorrect. Utilisez « Continuer avec Google » pour vous connecter.");
      }
      console.warn("Firebase email/password sign-in unavailable, checking local admin fallback:", e?.message);
    }
  }

  // 3. Primary admin local fallback
  if (isPrimaryAdmin) {
    const expectedPass = getLocalAdminPassword();
    if (pass !== expectedPass) {
      throw new Error("Mot de passe administrateur incorrect. Ou connectez-vous avec Google.");
    }
  }

  const userAccount: UserAccount = {
    uid: `user_${Date.now()}`,
    email: cleanIdentifier,
    displayName: cleanIdentifier.split('@')[0],
    role: isPrimaryAdmin ? 'admin' : 'customer'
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
      console.warn("Firebase register fallback:", e?.message);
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
    return onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser && fbUser.email) {
        const isAdmin = await checkIsAuthorizedAdminAsync(fbUser);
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
        if (local) {
          try {
            callback(JSON.parse(local));
            return;
          } catch {
            // ignore parse error
          }
        }
        callback(null);
      }
    });
  } else {
    const local = localStorage.getItem(AUTH_STORAGE_KEY);
    callback(local ? JSON.parse(local) : null);
    return () => {};
  }
}
