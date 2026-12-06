/*
 * Platform owner dashboard data (/admin). Not for customers.
 *
 * Access: a valid Firebase ID token whose email is listed in the ADMIN_EMAILS
 * environment variable (comma-separated) AND is verified. The verified check
 * matters: email/password sign-up does not prove the address, so without it
 * anyone who registered the admin address first would get in.
 *
 * Reads everything with the Admin SDK and returns one summary row per company.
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
const PRICES = { starter: 99, growth: 149, professional: 225 };
const iso = (t) => (t?.toDate ? t.toDate().toISOString() : t instanceof Date ? t.toISOString() : t || null);

async function count(q) {
  try { return (await q.count().get()).data().count; } catch { return null; }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const admins = String(process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken((req.body || {}).idToken || '');
  } catch {
    return res.status(401).json({ error: 'Please sign in.' });
  }
  const email = String(decoded.email || '').toLowerCase();
  if (!admins.length || !admins.includes(email)) return res.status(403).json({ error: 'This account does not have access.' });
  if (!decoded.email_verified) return res.status(403).json({ error: 'verify-email' });

  try {
    const [companiesSnap, ownersSnap, techsSnap, promoSnap] = await Promise.all([
      db.collection('companies').get(),
      db.collection('users').where('role', '==', 'owner').get(),
      db.collection('users').where('role', '==', 'tech').get(),
      db.collection('promoUses').get(),
    ]);

    const owners = new Map(ownersSnap.docs.map((d) => [d.data().companyId || d.id, { id: d.id, ...d.data() }]));
    const techCounts = {};
    techsSnap.docs.forEach((d) => { const c = d.data().companyId; if (c) techCounts[c] = (techCounts[c] || 0) + 1; });
    const now = Date.now();

    const rows = await Promise.all(companiesSnap.docs.map(async (d) => {
      const c = d.data();
      const o = owners.get(d.id) || {};
      const sub = o.subscription || {};
      const plan = sub.plan || c.subscriptionPlan || 'starter';
      const trialEndsAt = iso(sub.trialEndsAt || c.trialEndsAt);
      let status = String(sub.status || c.subscriptionStatus || 'unknown').toLowerCase();
      if (status === 'trialing' && trialEndsAt && new Date(trialEndsAt).getTime() < now) status = 'trial_expired';
      // "active" without a Stripe subscription is an old account from before
      // billing was connected, not a paying customer.
      if (status === 'active' && !sub.stripeSubscriptionId && !c.subscriptionId) status = 'active_unpaid';
      if (c.isDemo) status = 'demo';
      const jobsRef = db.collection('companies').doc(d.id).collection('jobs');
      const [jobCount, lastJobSnap] = await Promise.all([
        count(jobsRef),
        jobsRef.orderBy('createdAt', 'desc').limit(1).get().catch(() => null),
      ]);
      const name = c.name || '(no company name)';
      const ownerEmail = o.email || c.ownerEmail || '';
      return {
        companyId: d.id,
        company: name,
        ownerName: o.fullName || c.ownerName || '',
        ownerEmail,
        phone: c.phone || '',
        signedUpAt: iso(c.createdAt || o.createdAt),
        plan,
        monthlyPrice: PRICES[plan] || null,
        status,
        trialEndsAt,
        currentPeriodEnd: iso(sub.currentPeriodEnd),
        promoCode: o.promoCode || c.promoCode || null,
        trialBlocked: o.trialBlockedReason || null,
        technicians: techCounts[d.id] || c.technicianCount || 0,
        jobs: jobCount,
        lastJobAt: lastJobSnap && !lastJobSnap.empty ? iso(lastJobSnap.docs[0].data().createdAt) : null,
        hasStripe: !!(o.stripeCustomerId || c.stripeCustomerId),
        isTest: /\btest\b/i.test(name) || /@(example|test)\.com$/i.test(ownerEmail),
        isDemo: !!c.isDemo,
      };
    }));

    rows.sort((a, b) => String(b.signedUpAt || '').localeCompare(String(a.signedUpAt || '')));

    const singleUse = String(process.env.PROMO_SINGLE_USE || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    const used = new Map(promoSnap.docs.map((p) => [p.id, { email: p.data().email || '', usedAt: iso(p.data().usedAt) }]));
    const promoCodes = singleUse.map((code) => ({ code, used: used.has(code), ...(used.get(code) || {}) }));

    return res.status(200).json({ generatedAt: new Date().toISOString(), companies: rows, promoCodes });
  } catch (err) {
    console.error('Admin overview error:', err);
    return res.status(500).json({ error: 'Could not load the dashboard data.' });
  }
}
