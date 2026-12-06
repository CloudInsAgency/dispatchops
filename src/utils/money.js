/* Job prices. Stored on each job as plain numbers (dollars):
     estimatePrice  quoted to the customer when the job is created (optional)
     finalPrice     what the job actually came to, entered at close-out
     paymentStatus  'paid' | 'unpaid'
     paymentMethod  'card' | 'cash' | 'check' | 'financing' | 'other'
   This tracks what jobs are worth. It is not invoicing or accounting. */

export const PAYMENT_METHODS = [
  ['card', 'Card'],
  ['cash', 'Cash'],
  ['check', 'Check'],
  ['financing', 'Financing'],
  ['other', 'Other'],
];

/** "$1,250.50", "1250.5", "1,250" -> 1250.5; blank or invalid -> null. */
export const parseMoney = (v) => {
  if (v === null || v === undefined) return null;
  const n = parseFloat(String(v).replace(/[$,\s]/g, ''));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
};

export const fmtMoney = (n, { cents = false } = {}) =>
  typeof n === 'number' && Number.isFinite(n)
    ? n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })
    : '—';

/** Whether technicians may see and enter prices (owner setting; on unless turned off). */
export const techsSeePrices = (company) => company?.techsSeePrices !== false;

/** A Firestore Timestamp, Date or string -> Date (or null). */
export const asDate = (v) => (v?.toDate ? v.toDate() : v ? new Date(v) : null);
