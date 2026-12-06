/*
 * The release schedule. Every post is written ahead of time; each one goes
 * live by itself on its date (New York time), with no redeploy, because the
 * blog pages are rendered on request and hide anything dated in the future.
 *
 * Three posts launch together; after that one is released every Monday,
 * Wednesday and Friday. Winter topics come first, summer topics last.
 * To change the order, reorder ORDER; dates are assigned automatically.
 */
import a from './posts-a.js';
import b from './posts-b.js';
import c from './posts-c.js';

const ORDER = [
  // launch day
  'how-to-dispatch-hvac-technicians', 'hvac-heating-season-call-surge', 'estimate-vs-final-price-tracking',
  // then Mon / Wed / Fri
  'frozen-pipe-calls-winter-playbook', 'morning-dispatch-checklist', 'getting-paid-on-site',
  'handle-emergency-service-calls', 'after-hours-on-call-rotation', 'job-photos-and-customer-signatures',
  'whiteboard-to-dispatch-software', 'hiring-your-first-technician', 'field-service-kpis-small-business',
  'how-many-jobs-per-technician-per-day', 'electrical-contractor-scheduling-tips', 'daily-revenue-per-technician',
  'dispatch-spreadsheet-vs-software', 'maintenance-agreement-scheduling', 'onboarding-new-technicians',
  'reduce-drive-time-between-service-calls', 'planning-service-area-zones', 'technician-location-tracking-privacy',
  'handle-reschedules-and-no-shows', 'scheduling-multi-day-install-jobs', 'customer-communication-on-the-way',
  'assign-jobs-by-technician-skill', 'spring-ac-tune-up-season-planning', 'choosing-field-service-software',
  'should-the-owner-dispatch', 'summer-ac-emergency-triage', 'improve-first-time-fix-rate',
];

const LAUNCH = '2026-12-06';
const LAUNCH_COUNT = 3;
const RELEASE_DAYS = new Set([1, 3, 5]); // Mon, Wed, Fri

const iso = (d) => d.toISOString().slice(0, 10);

function schedule(n) {
  const dates = Array(Math.min(n, LAUNCH_COUNT)).fill(LAUNCH);
  const d = new Date(`${LAUNCH}T12:00:00Z`);
  while (dates.length < n) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (RELEASE_DAYS.has(d.getUTCDay())) dates.push(iso(d));
  }
  return dates;
}

const bySlug = new Map([...a, ...b, ...c].map((p) => [p.slug, p]));
const missing = ORDER.filter((s) => !bySlug.has(s));
if (missing.length) throw new Error(`Blog posts missing: ${missing.join(', ')}`);
const dates = schedule(ORDER.length);

/* Every post, oldest first, with its release date. */
export const ALL_POSTS = ORDER.map((slug, i) => ({ ...bySlug.get(slug), date: dates[i] }));

export const CATEGORIES = ['Dispatching', 'Trades & Seasons', 'Running the Business'];

/* Today's date in New York, so a post appears at midnight Eastern. */
export function todayNY(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/* Released posts, newest first. */
export function livePosts(now = new Date()) {
  const today = todayNY(now);
  return ALL_POSTS.filter((p) => p.date <= today).reverse();
}
