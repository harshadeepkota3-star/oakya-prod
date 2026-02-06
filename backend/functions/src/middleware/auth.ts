import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

const db = admin.firestore();

// ─────────────────────────────────────────────
// VERIFY CALLER IS AUTHENTICATED
// ─────────────────────────────────────────────
export function requireAuth(
  context: functions.https.CallableContext
): string {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "You must be logged in."
    );
  }
  return context.auth.uid;
}

// ─────────────────────────────────────────────
// VERIFY CALLER IS THE SINGLE ADMIN
// ─────────────────────────────────────────────
export async function requireAdmin(
  context: functions.https.CallableContext
): Promise<string> {
  const uid = requireAuth(context);
  const userDoc = await db.collection("users").doc(uid).get();

  if (!userDoc.exists || userDoc.data()?.role !== "admin") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "Admin access required."
    );
  }
  return uid;
}

// ─────────────────────────────────────────────
// VERIFY ADMIN COUNT INVARIANT (max 1 admin)
// ─────────────────────────────────────────────
export async function verifyAdminSingleton(): Promise<void> {
  const adminSnapshot = await db
    .collection("users")
    .where("role", "==", "admin")
    .get();

  if (adminSnapshot.size > 1) {
    // This should never happen. Log critical error.
    functions.logger.error(
      "CRITICAL: Multiple admins detected!",
      { count: adminSnapshot.size }
    );
    throw new functions.https.HttpsError(
      "internal",
      "Admin invariant violated. Contact support."
    );
  }
}
