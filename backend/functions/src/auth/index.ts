import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { requireAdmin } from "../middleware/auth";

const db = admin.firestore();

// ─────────────────────────────────────────────
// ON USER CREATED (Auth Trigger)
// Creates user document in Firestore with role: user
// ─────────────────────────────────────────────
export const onUserCreated = functions
  .region("asia-south1")
  .auth.user()
  .onCreate(async (user) => {
    const { uid, email } = user;

    await db.collection("users").doc(uid).set({
      id: uid,
      email: email || "",
      role: "user",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    functions.logger.info(`User document created for ${uid}`);
  });

// ─────────────────────────────────────────────
// SET ADMIN (Callable - first-time setup only)
// Enforces: exactly ONE admin per Firebase project
// ─────────────────────────────────────────────
export const setAdmin = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "Must be logged in."
      );
    }

    const uid = context.auth.uid;

    // Check if ANY admin already exists
    const existingAdmin = await db
      .collection("admin_registry")
      .doc("singleton")
      .get();

    if (existingAdmin.exists) {
      throw new functions.https.HttpsError(
        "already-exists",
        "An admin already exists for this store. Only one admin is allowed per store."
      );
    }

    // Atomic: set admin registry + update user role in transaction
    await db.runTransaction(async (txn) => {
      // Double-check inside transaction
      const registryRef = db.collection("admin_registry").doc("singleton");
      const registryDoc = await txn.get(registryRef);

      if (registryDoc.exists) {
        throw new functions.https.HttpsError(
          "already-exists",
          "Admin already registered (race condition prevented)."
        );
      }

      // Set the singleton registry
      txn.set(registryRef, {
        adminUid: uid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Update user role
      txn.update(db.collection("users").doc(uid), {
        role: "admin",
      });
    });

    // Set custom claim for Firebase Auth
    await admin.auth().setCustomUserClaims(uid, { admin: true });

    functions.logger.info(`Admin set: ${uid}`);
    return { success: true, message: "You are now the store admin." };
  });

// ─────────────────────────────────────────────
// TRANSFER ADMIN (Callable - current admin only)
// Transfers admin role to another user
// ─────────────────────────────────────────────
export const transferAdmin = functions
  .region("asia-south1")
  .https.onCall(async (data, context) => {
    const currentAdminUid = await requireAdmin(context);
    const { newAdminEmail } = data;

    if (!newAdminEmail) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "New admin email is required."
      );
    }

    // Find the target user
    let targetUser: admin.auth.UserRecord;
    try {
      targetUser = await admin.auth().getUserByEmail(newAdminEmail);
    } catch {
      throw new functions.https.HttpsError(
        "not-found",
        `No user found with email: ${newAdminEmail}`
      );
    }

    const newAdminUid = targetUser.uid;

    if (newAdminUid === currentAdminUid) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "You are already the admin."
      );
    }

    // Atomic transfer
    await db.runTransaction(async (txn) => {
      // Downgrade current admin
      txn.update(db.collection("users").doc(currentAdminUid), {
        role: "user",
      });

      // Upgrade new admin
      txn.update(db.collection("users").doc(newAdminUid), {
        role: "admin",
      });

      // Update registry
      txn.update(db.collection("admin_registry").doc("singleton"), {
        adminUid: newAdminUid,
        transferredFrom: currentAdminUid,
        transferredAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    // Update custom claims
    await admin.auth().setCustomUserClaims(currentAdminUid, { admin: false });
    await admin.auth().setCustomUserClaims(newAdminUid, { admin: true });

    functions.logger.info(
      `Admin transferred from ${currentAdminUid} to ${newAdminUid}`
    );
    return { success: true };
  });
