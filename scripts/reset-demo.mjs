import { createRequire } from 'module';
const require = createRequire('/Users/bpthomeyair15/Downloads/web-dashboard/package.json');
const admin = require('firebase-admin'); const fs = require('fs');
const [envPath, pwPath] = process.argv.slice(2);
const env = Object.fromEntries(fs.readFileSync(envPath, 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')]; }));
const [ownerPw, techPw] = fs.readFileSync(pwPath, 'utf8').trim().split('\n');
admin.initializeApp({ credential: admin.credential.cert({ projectId: env.VITE_FIREBASE_PROJECT_ID, clientEmail: env.FIREBASE_CLIENT_EMAIL, privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') }) });
const db = admin.firestore(); const auth = admin.auth();
const TS = admin.firestore.Timestamp; const now = new Date();

async function login(email, password, displayName) {
  try { const u = await auth.getUserByEmail(email); await auth.updateUser(u.uid, { password, emailVerified: true, displayName }); return u.uid; }
  catch { return (await auth.createUser({ email, password, emailVerified: true, displayName })).uid; }
}
const ownerUid = await login('demo@clouddispatchops.com', ownerPw, 'Demo Owner');
const techUid = await login('demo.tech@clouddispatchops.com', techPw, 'Mike Rodriguez');
const company = db.collection('companies').doc(ownerUid);
await db.recursiveDelete(company);

await company.set({
  name: 'Demo HVAC Co.', isDemo: true, ownerId: ownerUid, ownerName: 'Demo Owner', ownerEmail: 'demo@clouddispatchops.com',
  phone: '(973) 555-0100', address: 'West Orange, NJ', city: 'West Orange', state: 'NJ', zip: '07052',
  isActive: true, subscriptionStatus: 'active', subscriptionPlan: 'growth', subscriptionId: 'demo-account',
  technicianCount: 4, createdAt: TS.fromDate(now),
});
await db.collection('users').doc(ownerUid).set({
  uid: ownerUid, email: 'demo@clouddispatchops.com', fullName: 'Demo Owner', role: 'owner', companyId: ownerUid, isDemo: true,
  createdAt: TS.fromDate(now),
  subscription: { plan: 'growth', techLimit: 10, jobLimit: null, status: 'active', stripeSubscriptionId: 'demo-account', stripeCustomerId: '' },
});

const techs = [
  { name: 'Mike Rodriguez', email: 'demo.tech@clouddispatchops.com', phone: '(973) 555-0111', authUid: techUid },
  { name: 'Sarah Chen', email: 'sarah.demo@clouddispatchops.com', phone: '(973) 555-0112' },
  { name: 'James Wilson', email: 'james.demo@clouddispatchops.com', phone: '(973) 555-0113' },
  { name: 'Tony Russo', email: 'tony.demo@clouddispatchops.com', phone: '(973) 555-0114' },
];
const techIds = {};
for (const t of techs) {
  const ref = await company.collection('technicians').add({ ...t, fullName: t.name, status: 'available', companyId: ownerUid, createdAt: TS.fromDate(now), updatedAt: TS.fromDate(now) });
  techIds[t.name] = ref.id;
}
await db.collection('users').doc(techUid).set({ uid: techUid, email: techs[0].email, fullName: 'Mike Rodriguez', role: 'tech', companyId: ownerUid, phone: techs[0].phone, locationConsent: true, isDemo: true, createdAt: TS.fromDate(now) });

// Map points are dated far ahead so "Where the crew has been today" always has
// a route to show on the demo; the panel only displays the time of day.
const mapDay = (h, m) => new Date(2030, 0, 15, h, m);
const today = (h, m) => { const d = new Date(); d.setHours(h, m, 0, 0); return d; };
const pt = (status, lat, lng, h, m, tech) => ({ status, label: { en_route: 'En route', in_progress: 'Arrived', completed: 'Completed' }[status], lat, lng, accuracy: 12, at: TS.fromDate(mapDay(h, m)), techName: tech, techUid: tech === 'Mike Rodriguez' ? techUid : null });
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; // local time, as the app stores it
const jobs = [
  { customerName: 'Linda Morales', street: '42 Prospect Ave', city: 'West Orange', jobType: 'repair', priority: 'high', status: 'completed', tech: 'Mike Rodriguez', at: today(8, 0), estimatePrice: 250, finalPrice: 289, paymentStatus: 'paid', paymentMethod: 'card', notes: 'No heat. Igniter replaced, system tested.',
    trail: [pt('en_route', 40.7934, -74.2493, 7, 41, 'Mike Rodriguez'), pt('in_progress', 40.7987, -74.2391, 8, 2, 'Mike Rodriguez'), pt('completed', 40.7989, -74.2389, 9, 15, 'Mike Rodriguez')] },
  { customerName: 'Robert Kim', street: '18 Northfield Ave', city: 'West Orange', jobType: 'maintenance', priority: 'medium', status: 'completed', tech: 'Sarah Chen', at: today(8, 30), estimatePrice: 149, finalPrice: 149, paymentStatus: 'paid', paymentMethod: 'check', notes: 'Annual furnace tune-up. Filter replaced.',
    trail: [pt('en_route', 40.7795, -74.2627, 8, 10, 'Sarah Chen'), pt('in_progress', 40.7768, -74.2577, 8, 31, 'Sarah Chen'), pt('completed', 40.7770, -74.2575, 9, 40, 'Sarah Chen')] },
  { customerName: 'Patricia Nunez', street: '230 Eagle Rock Ave', city: 'West Orange', jobType: 'installation', priority: 'medium', status: 'in_progress', tech: 'Mike Rodriguez', at: today(10, 0), estimatePrice: 425, notes: 'New thermostat install, homeowner on site.',
    trail: [pt('en_route', 40.7989, -74.2389, 9, 35, 'Mike Rodriguez'), pt('in_progress', 40.8106, -74.2627, 9, 58, 'Mike Rodriguez')] },
  { customerName: 'Grove St Dental', street: '115 S Orange Ave', city: 'South Orange', jobType: 'repair', priority: 'high', status: 'en_route', tech: 'James Wilson', at: today(10, 30), estimatePrice: 650, notes: 'Rooftop unit blowing warm air. Commercial account.',
    trail: [pt('en_route', 40.7590, -74.2380, 10, 12, 'James Wilson')] },
  { customerName: 'Michael Brennan', street: '9 Mt Pleasant Ave', city: 'Livingston', jobType: 'repair', priority: 'medium', status: 'en_route', tech: 'Sarah Chen', at: today(11, 0), estimatePrice: 195, notes: 'Water heater pilot keeps going out.',
    trail: [pt('en_route', 40.7770, -74.2575, 10, 40, 'Sarah Chen')] },
  { customerName: 'Angela Foster', street: '61 Valley Rd', city: 'Montclair', jobType: 'maintenance', priority: 'low', status: 'scheduled', tech: 'Tony Russo', at: today(13, 0), estimatePrice: 399, notes: 'Duct cleaning, 3-bedroom.' },
  { customerName: 'Verona Pizza Co.', street: '480 Bloomfield Ave', city: 'Verona', jobType: 'repair', priority: 'high', status: 'scheduled', tech: 'James Wilson', at: today(14, 0), estimatePrice: 550, notes: 'Walk-in cooler not holding temp.' },
  { customerName: 'David & Rachel Stein', street: '7 Ridgeway Ave', city: 'West Orange', jobType: 'estimate', priority: 'medium', status: 'unassigned', at: today(15, 30), notes: 'Quote for central AC replacement.' },
  { customerName: 'Omar Haddad', street: '305 Pleasant Valley Way', city: 'West Orange', jobType: 'repair', priority: 'high', status: 'unassigned', at: today(16, 0), estimatePrice: 275, notes: 'Furnace short-cycling. Customer prefers afternoon.' },
];
for (const j of jobs) {
  const { tech, at, trail, ...rest } = j;
  const zip = { 'West Orange': '07052', 'South Orange': '07079', Livingston: '07039', Montclair: '07042', Verona: '07044' }[j.city];
  await company.collection('jobs').add({
    ...rest, customerPhone: '(973) 555-01' + String(20 + jobs.indexOf(j)).padStart(2, '0'),
    address: `${j.street}, ${j.city}, NJ ${zip}`, unit: '', state: 'NJ', zip,
    assignedTo: tech ? techIds[tech] : '', assignedToName: tech || '', assignedToUid: tech === 'Mike Rodriguez' ? techUid : null,
    scheduledDateTime: iso(at), createdAt: TS.fromDate(new Date(at.getTime() - 86400000)), createdBy: ownerUid, updatedAt: TS.fromDate(now),
    ...(trail ? { locationTrail: trail, lastKnownLocation: { lat: trail.at(-1).lat, lng: trail.at(-1).lng, status: trail.at(-1).status } } : {}),
    ...(j.status === 'completed' ? { completedAt: TS.fromDate(new Date(at.getTime() + 75 * 60000)), jobDuration: 75 * 60 } : {}),
    activityLog: [{ type: 'created', userName: 'Demo Owner', timestamp: TS.fromDate(new Date(at.getTime() - 86400000)) }],
  });
}

// Three weeks of finished jobs so Reports > Revenue has a history to show.
// Deterministic (seeded) so every reset looks the same.
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const histCustomers = ['Karen Lopez', 'Tom Becker', 'Essex Fells Library', 'Nina Patel', 'Joe Russo', 'Maria Gomez', 'Livingston Deli', 'Chris Walsh', 'Hannah Lee', 'Paul Ortiz', 'Montclair Yoga', 'Ed Murphy', 'Grace Kim', 'Victor Hale', 'Dana Price', 'Leo Marino', 'Ruth Adler', 'Sam Okafor'];
const histStreets = [['14 Gregory Ave', 'West Orange'], ['88 Main St', 'West Orange'], ['5 Fells Rd', 'Essex Fells'], ['210 Livingston Ave', 'Livingston'], ['33 Church St', 'Montclair'], ['71 Pompton Ave', 'Verona'], ['19 Irvington Ave', 'South Orange'], ['402 Mt Prospect Ave', 'Verona']];
const histTypes = [['repair', 180, 520], ['maintenance', 129, 189], ['installation', 900, 4200], ['repair', 150, 380]];
const techNames = Object.keys(techIds);
const histZip = { 'West Orange': '07052', 'Essex Fells': '07021', Livingston: '07039', Montclair: '07042', Verona: '07044', 'South Orange': '07079' };
let hist = 0;
for (let back = 21; back >= 1; back--) {
  const day = new Date(); day.setDate(day.getDate() - back);
  if (day.getDay() === 0) continue;                       // closed Sundays
  const n = day.getDay() === 6 ? 2 : 3 + Math.floor(rnd() * 3);
  for (let k = 0; k < n; k++) {
    const [type, lo, hi] = histTypes[Math.floor(rnd() * histTypes.length)];
    const est = Math.round((lo + rnd() * (hi - lo)) / 5) * 5;
    const drift = rnd() < 0.6 ? 0 : Math.round((rnd() - 0.35) * est * 0.3 / 5) * 5;
    const final = Math.max(0, est + drift);
    const [street, city] = histStreets[Math.floor(rnd() * histStreets.length)];
    const tech = techNames[Math.floor(rnd() * techNames.length)];
    const start = new Date(day); start.setHours(8 + k * 2 + Math.floor(rnd() * 2), rnd() < 0.5 ? 0 : 30, 0, 0);
    const done = new Date(start.getTime() + (45 + rnd() * 120) * 60000);
    const unpaid = back <= 6 && rnd() < 0.25;
    await company.collection('jobs').add({
      customerName: histCustomers[Math.floor(rnd() * histCustomers.length)], customerPhone: '(973) 555-01' + String(40 + (hist % 50)).padStart(2, '0'),
      street, city, state: 'NJ', zip: histZip[city], unit: '', address: `${street}, ${city}, NJ ${histZip[city]}`,
      jobType: type, priority: rnd() < 0.2 ? 'high' : 'medium', status: 'completed',
      assignedTo: techIds[tech], assignedToName: tech, assignedToUid: tech === 'Mike Rodriguez' ? techUid : null,
      scheduledDateTime: iso(start), estimatePrice: est, finalPrice: final,
      paymentStatus: unpaid ? 'unpaid' : 'paid', paymentMethod: unpaid ? null : ['card', 'card', 'card', 'check', 'cash', 'financing'][Math.floor(rnd() * 6)],
      completedAt: TS.fromDate(done), jobDuration: Math.round((done - start) / 1000),
      createdAt: TS.fromDate(new Date(start.getTime() - 86400000)), createdBy: ownerUid, updatedAt: TS.fromDate(done),
      activityLog: [{ type: 'created', userName: 'Demo Owner', timestamp: TS.fromDate(new Date(start.getTime() - 86400000)) }],
    });
    hist++;
  }
}
console.log('history jobs', hist);
console.log('demo ready: owner', ownerUid.slice(0, 6), 'tech', techUid.slice(0, 6), 'jobs', jobs.length, 'techs', techs.length);
