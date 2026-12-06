/*
 * Promo codes that lengthen the free trial (e.g. a local-outreach code giving
 * a full month free, no card).
 *
 * Codes live in the PROMO_CODES environment variable, not in the code, so they
 * never ship in the browser bundle and can be changed without a code edit:
 *     PROMO_CODES="LOCAL30:30,SPRING45:45"      (CODE:trial-days, comma-separated)
 *
 * Two calls:
 *   POST { code }            -> { valid, days }       check only, used by the signup form
 *   POST { code, idToken }   -> { applied, trialEndsAt } apply to the signed-in owner
 *
 * Applying is server-side with the Admin SDK, verified against the caller's
 * Firebase ID token, once per account, and only while the account is still on
 * its trial. Each redemption is logged to promoRedemptions/{uid} (no client
 * access) so it is possible to see who used which code.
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

function lookup(code) {
  const wanted = String(code || '').trim().toUpperCase();
  if (!wanted) return null;
  for (const entry of String(process.env.PROMO_CODES || '').split(',')) {
    const [name, days] = entry.split(':').map((s) => s.trim());
    const n = parseInt(days, 10);
    if (name && name.toUpperCase() === wanted && n > 0 && n <= 120) return { code: name.toUpperCase(), days: n };
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { code, idToken } = req.body || {};
  const promo = lookup(code);
  if (!promo) return res.status(200).json({ valid: false });
  if (!idToken) return res.status(200).json({ valid: true, days: promo.days });

  try {
    const { uid } = await admin.auth().verifyIdToken(idToken);
    const userRef = db.collection('users').doc(uid);

    const result = await db.runTransaction(async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists) return { error: 'Account not found.' };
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
