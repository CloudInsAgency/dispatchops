/*
 * One free trial per phone number.
 *
 *   POST { phone }            -> { available }        check, used by the signup form
 *   POST { phone, idToken }   -> { claimed }          claim for the signed-in new owner
 *
 * Numbers are stored as 10 digits in trialPhones/{digits}, written only here
 * with the Admin SDK (the browser cannot read or write that collection).
 *
 * If a number already belongs to another account, the claim fails and the new
 * account's trial is ended immediately, so someone who skips the form check
 * still has to subscribe. A one-time promo code applied afterwards still gives
 * its free month: those codes are handed out personally, so they win.
 *
 * Limitation: the number is not verified by text message, so a made-up number
 * gets past this. It stops the casual repeat sign-up with a new email.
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

const db = admin.firestore();

/** US numbers only: 10 digits, a leading country code 1 is dropped. */
export function normalizePhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('1')) d = d.slice(1);
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(d) ? d : null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { phone, idToken } = req.body || {};
  const digits = normalizePhone(phone);
  if (!digits) return res.status(400).json({ error: 'Please enter a valid 10-digit US phone number.' });

  const phoneRef = db.collection('trialPhones').doc(digits);

  if (!idToken) {
    const snap = await phoneRef.get();
    return res.status(200).json({ available: !snap.exists });
  }

  try {
    const { uid, email } = await admin.auth().verifyIdToken(idToken);
    const userRef = db.collection('users').doc(uid);

    const result = await db.runTransaction(async (tx) => {
      const [phoneSnap, userSnap] = await Promise.all([tx.get(phoneRef), tx.get(userRef)]);
      if (!userSnap.exists) return { error: 'Account not found.' };
      const user = userSnap.data();
      if (user.role !== 'owner') return { error: 'Only company owners start trials.' };

      if (phoneSnap.exists && phoneSnap.data().uid !== uid) {
        // Number already used for a trial: end this account's trial now.
        const now = admin.firestore.Timestamp.now();
        if (user.subscription?.status === 'trialing') {
          tx.update(userRef, { 'subscription.trialEndsAt': now, trialBlockedReason: 'phone-already-used' });
          tx.set(db.collection('companies').doc(user.companyId || uid), { trialEndsAt: now }, { merge: true });
        }
        return { claimed: false };
      }

      tx.set(phoneRef, {
        uid,
        email: email || user.email || '',
        companyId: user.companyId || uid,
        claimedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return { claimed: true };
    });

    if (result.error) return res.status(400).json(result);
    return res.status(200).json(result);
  } catch (err) {
    console.error('Trial phone error:', err);
    return res.status(401).json({ error: 'Could not verify your account. Please try again.' });
  }
}
