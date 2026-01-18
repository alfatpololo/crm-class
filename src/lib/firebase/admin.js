import { initializeApp, getApps, getApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";

// Helper to check if we're in a server environment
const isServer = typeof window === 'undefined';

let adminApp;
let adminDb;
let adminAuth;
let adminStorage;

if (isServer) {
    if (getApps().length === 0) {
        // Check if we have service account credentials in env
        let serviceAccount = null;
        try {
            if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
                serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
            }
        } catch (e) {
            console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY', e);
        }

        if (serviceAccount) {
            console.log('Initializing Firebase Admin with Service Account');
            adminApp = initializeApp({
                credential: cert(serviceAccount),
                projectId: serviceAccount.project_id || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
            });
        } else {
            console.log('Initializing Firebase Admin with Default Credentials');
            // Fallback for some environments or if using default google creds
            adminApp = initializeApp({
                projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
            });
        }

    } else {
        adminApp = getApp();
    }

    adminDb = getFirestore(adminApp);
    adminAuth = getAuth(adminApp);
    adminStorage = getStorage(adminApp);
}

export { adminDb, adminAuth, adminStorage };
