import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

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
): never {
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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getActiveFirebaseConfig() {
  return {
    apiKey: firebaseConfig.apiKey || '',
    authDomain: firebaseConfig.authDomain || '',
    projectId: firebaseConfig.projectId || '',
    storageBucket: firebaseConfig.storageBucket || '',
    messagingSenderId: firebaseConfig.messagingSenderId || '',
    appId: firebaseConfig.appId || '',
    firestoreDatabaseId: firebaseConfig.firestoreDatabaseId || '(default)',
  };
}

const activeConfig = getActiveFirebaseConfig();

export const isFirebaseConfigured = Boolean(
  activeConfig.apiKey &&
    activeConfig.apiKey.length > 5 &&
    activeConfig.projectId &&
    activeConfig.projectId !== 'dar-alyssa-tn'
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
  console.warn('Firebase initialization deferred:', e);
}

export { app, db, auth, storage };

/**
 * Validates connection to Firestore on startup and on admin diagnostic request
 */
export async function testConnection(): Promise<{ connected: boolean; message: string }> {
  if (!db) {
    return {
      connected: false,
      message: "Firebase n'est pas encore configuré avec des clés API valides.",
    };
  }
  try {
    await getDocFromServer(doc(db, 'settings', 'store'));
    return {
      connected: true,
      message: `Connecté avec succès à Cloud Firestore (${activeConfig.projectId}).`,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return {
        connected: false,
        message: 'Le client est hors ligne ou la base Firestore est inaccessible.',
      };
    }
    return {
      connected: false,
      message: error instanceof Error ? error.message : 'Erreur de connexion Firestore.',
    };
  }
}

if (isFirebaseConfigured && db) {
  testConnection().catch(() => {});
}
