/*
 * Shared by the billing endpoints: verifies the caller's Firebase ID token and
 * loads their user document, so the server decides whose account is being
 * billed rather than trusting IDs sent from the browser.
 * (Files in api/ that start with "_" are helpers, not routes.)
 */
import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

/** Returns { uid, email, user } or throws. */
export async function verifyOwner(idToken) {
  if (!idToken) throw new Error('Please sign in again.');
  const { uid, email } = await admin.auth().verifyIdToken(idToken);
  const snap = await admin.firestore().collection('users').doc(uid).get();
  if (!snap.exists) throw new Error('Account not found.');
  const user = snap.data();
  if (user.role !== 'owner') throw new Error('Only the company owner can manage billing.');
  return { uid, email, user };
}
