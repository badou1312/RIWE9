import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import defaultAppletConfig from '../../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  authInstance?: Auth | null
) {
  const currentAuth = authInstance || auth;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentAuth?.currentUser?.uid,
      email: currentAuth?.currentUser?.email,
      emailVerified: currentAuth?.currentUser?.emailVerified,
      isAnonymous: currentAuth?.currentUser?.isAnonymous,
      tenantId: currentAuth?.currentUser?.tenantId,
      providerInfo:
        currentAuth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn('Firestore Error Context: ', JSON.stringify(errInfo));
  return errInfo;
}

// Check if credentials are provided in localStorage or env or default config
export function getActiveFirebaseConfig() {
  try {
    const savedCustomConfig = localStorage.getItem('dar_alyssa_firebase_config');
    if (savedCustomConfig) {
      const parsed = JSON.parse(savedCustomConfig);
      if (parsed.apiKey && parsed.projectId) {
        return parsed;
      }
    }
  } catch {
    // Ignore localStorage parse errors
  }

  // Check env vars
  const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || defaultAppletConfig.apiKey,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || defaultAppletConfig.authDomain,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || defaultAppletConfig.projectId,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || defaultAppletConfig.storageBucket,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || defaultAppletConfig.messagingSenderId,
    appId: import.meta.env.VITE_FIREBASE_APP_ID || defaultAppletConfig.appId,
    firestoreDatabaseId: defaultAppletConfig.firestoreDatabaseId || '(default)',
  };

  return envConfig;
}

const activeConfig = getActiveFirebaseConfig();
export const isFirebaseConfigured = Boolean(
  activeConfig.apiKey && activeConfig.apiKey.length > 5 &&
  activeConfig.projectId && activeConfig.projectId !== 'dar-alyssa-tn'
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
let storage: FirebaseStorage | null = null;

try {
  if (isFirebaseConfigured) {
    if (!getApps().length) {
      app = initializeApp(activeConfig);
    } else {
      app = getApps()[0];
    }
    db = getFirestore(app, activeConfig.firestoreDatabaseId);
    auth = getAuth(app);
    storage = getStorage(app);
  }
} catch (e) {
  console.warn("Firebase initialization deferred:", e);
}

export { app, db, auth, storage };

/**
 * Validates connection to Firestore per skill requirements
 */
export async function testConnection(): Promise<{ connected: boolean; message: string }> {
  if (!db) {
    return {
      connected: false,
      message: "Firebase n'est pas encore configuré avec des clés API valides."
    };
  }
  try {
    await getDocFromServer(doc(db, 'settings', 'connection_test'));
    return { connected: true, message: "Connecté avec succès à Cloud Firestore." };
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      return { connected: false, message: "Le client est hors ligne ou les règles bloquent la requête." };
    }
    return { connected: false, message: error instanceof Error ? error.message : "Erreur de connexion Firestore." };
  }
}
