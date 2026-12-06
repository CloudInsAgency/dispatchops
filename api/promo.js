/*
 * Promo codes that lengthen the free trial.
 *
 * Two kinds, both set in Vercel environment variables (never in the browser bundle):
 *   PROMO_SINGLE_USE="CDO-AB12-CD34,CDO-EF56-GH78,..."  one-time codes: each works for
 *                                                         exactly one account, ever
 *   PROMO_SINGLE_USE_DAYS="30"                            trial length those codes give
 *   PROMO_CODES="SPRING45:45"                             optional reusable codes (CODE:days);
 *                                                         empty = none
 *
 * Two calls:
 *   POST { code }            -> { valid, days }          check only, used by the signup form
 *   POST { code, idToken }   -> { applied, trialEndsAt } apply to the signed-in owner
 *
 * Applying is server-side with the Admin SDK, verified against the caller's
 * Firebase ID token, once per account, and only while the account is on its
 * trial. A one-time code is claimed in promoUses/{CODE} inside the same
 * transaction, so it cannot be used by a second account even with a new email.
 * Every redemption is also logged to promoRedemptions/{uid}. Neither collection
 * is readable or writable from the browser (firestore.rules denies by default).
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
const norm = (c) => String(c || '').trim().toUpperCase();

function lookup(code) {
  const wanted = norm(code);
  if (!wanted) return null;
  const single = String(process.env.PROMO_SINGLE_USE || '').split(',').map(norm).filter(Boolean);
  if (single.includes(wanted)) {
    const days = parseInt(process.env.PROMO_SINGLE_USE_DAYS || '30', 10);
    return { code: wanted, days: days > 0 && days <= 120 ? days : 30, singleUse: true };
  }
  for (const entry of String(process.env.PROMO_CODES || '').split(',')) {
    const [name, days] = entry.split(':').map((s) => s.trim());
    const n = parseInt(days, 10);
    if (name && norm(name) === wanted && n > 0 && n <= 120) return { code: wanted, days: n, singleUse: false };
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { code, idToken } = req.body || {};
  const promo = lookup(code);
  if (!promo) return res.status(200).json({ valid: false });
  if (!idToken) {
    if (promo.singleUse && (await db.collection('promoUses').doc(promo.code).get()).exists) {
      return res.status(200).json({ valid: false, used: true });
    }
    return res.status(200).json({ valid: true, days: promo.days });
  }

  try {
    const { uid } = await admin.auth().verifyIdToken(idToken);
    const userRef = db.collection('users').doc(uid);

    const result = await db.runTransaction(async (tx) => {
      const snap = await tx.get(userRef);
      const useRef = db.collection('promoUses').doc(promo.code);
      const useSnap = promo.singleUse ? await tx.get(useRef) : null;
      if (!snap.exists) return { error: 'Account not found.' };
      if (useSnap?.exists) return { error: 'This promo code has already been used.' };
      const user = snap.data();
      if (user.role !== 'owner') return { error: 'Promo codes apply to company owner accounts.' };
      if (user.promoCode) return { error: 'A promo code has already been used on this account.' };
      if (user.subscription?.status !== 'trialing') return { error: 'Promo codes can only be added during the free trial.' };

      const trialEndsAt = admin.firestore.Timestamp.fromDate(new Date(Date.now() + promo.days * 86400000));
      tx.update(userRef, {
        'subscription.trialEndsAt': trialEndsAt,
        promoCode: promo.code,
        promoRedeemedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      tx.set(db.collection('companies').doc(user.companyId || uid), { trialEndsAt, promoCode: promo.code }, { merge: true });
      if (promo.singleUse) {
        tx.set(useRef, {
          uid,
          email: user.email || '',
          companyId: user.companyId || uid,
          days: promo.days,
          usedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
      tx.set(db.collection('promoRedemptions').doc(uid), {
        code: promo.code,
        days: promo.days,
        email: user.email || '',
        redeemedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return { applied: true, trialEndsAt: trialEndsAt.toDate().toISOString() };
    });

    if (result.error) return res.status(400).json(result);
    return res.status(200).json(result);
  } catch (err) {
    console.error('Promo apply error:', err);
    return res.status(401).json({ error: 'Could not verify your account. Please try again.' });
  }
}
