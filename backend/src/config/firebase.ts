// ═══════════════════════════════════════════════════════════════════════════
// FIREBASE ADMIN SDK CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════

import * as admin from "firebase-admin";
import * as fs from "fs";
import * as path from "path";

let initialized = false;
let initError: Error | null = null;

export function initializeFirebase(): void {
    if (initialized) {
        return;
    }

    if (initError) {
        throw initError;
    }

    try {
        // Check for service account key file path
        const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

        if (serviceAccountPath) {
            // Option 1: Load from file path
            const fullPath = path.resolve(serviceAccountPath);

            if (fs.existsSync(fullPath)) {
                const serviceAccount = JSON.parse(fs.readFileSync(fullPath, "utf8"));

                admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined,
                });

                console.log("✓ Firebase Admin SDK initialized from service account file");
                initialized = true;
                return;
            }
        }

        // Option 2: Use individual environment variables
        const projectId = process.env.FIREBASE_PROJECT_ID;
        const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
        const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;

        if (projectId && privateKey && clientEmail) {
            admin.initializeApp({
                credential: admin.credential.cert({
                    projectId,
                    privateKey,
                    clientEmail,
                }),
                storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined,
            });

            console.log("✓ Firebase Admin SDK initialized from environment variables");
            initialized = true;
            return;
        }

        // Option 3: Use GOOGLE_APPLICATION_CREDENTIALS (for cloud environments)
        if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
            admin.initializeApp();
            console.log("✓ Firebase Admin SDK initialized from GOOGLE_APPLICATION_CREDENTIALS");
            initialized = true;
            return;
        }

        // Option 4: For Render - parse FIREBASE_SERVICE_ACCOUNT as JSON string
        const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
        if (serviceAccountJson) {
            const serviceAccount = JSON.parse(serviceAccountJson);
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined,
            });
            console.log("✓ Firebase Admin SDK initialized from FIREBASE_SERVICE_ACCOUNT JSON");
            initialized = true;
            return;
        }

        // No credentials found - throw helpful error
        const errorMsg = `
╔══════════════════════════════════════════════════════════════════════════════╗
║  Firebase credentials not found!                                             ║
║                                                                              ║
║  Please set one of the following:                                            ║
║  1. FIREBASE_SERVICE_ACCOUNT_PATH - Path to service account JSON file        ║
║  2. FIREBASE_PROJECT_ID + FIREBASE_PRIVATE_KEY + FIREBASE_CLIENT_EMAIL       ║
║  3. GOOGLE_APPLICATION_CREDENTIALS                                           ║
║  4. FIREBASE_SERVICE_ACCOUNT - Full JSON as string (for Render)              ║
╚══════════════════════════════════════════════════════════════════════════════╝
`;
        console.error(errorMsg);
        initError = new Error("Firebase credentials not configured");
        throw initError;

    } catch (error: any) {
        console.error("❌ Failed to initialize Firebase Admin SDK:", error.message);
        initError = error;
        throw error;
    }
}

// Export Firestore instance (lazy initialization)
export function getFirestore(): FirebaseFirestore.Firestore {
    initializeFirebase();
    return admin.firestore();
}

// Export Auth instance (lazy initialization)
export function getAuth(): admin.auth.Auth {
    initializeFirebase();
    return admin.auth();
}

// Export admin for direct access if needed
export { admin };

