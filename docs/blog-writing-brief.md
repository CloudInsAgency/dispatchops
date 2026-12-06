# Blog writing brief — Cloud Dispatch Ops (clouddispatchops.com)

Audience: owners of small HVAC, plumbing and electrical companies (1–40 technicians) in the US, many dispatching from whiteboards, spreadsheets or phone calls. Plain, practical, friendly-expert voice. US English. Second person ("you").

## Output format (strict)
Write ONE file: an ES module that exports a default array of 10 post objects:

```js
export default [
  {
    slug: 'kebab-case-slug',            // as given
    title: 'Title Case Headline',       // <= 65 chars, includes the main search phrase
    description: '...',                 // meta description, 130–155 chars
    category: 'Dispatching' | 'Trades & Seasons' | 'Running the Business',
    readMinutes: 5,                     // integer, ~220 words/min
    body: `markdown here`,
  },
  ...
];
```

Body markdown — ONLY this subset (a tiny converter renders it):
- `## Heading` and `### Subheading` (never `#`)
- blank-line-separated paragraphs
- `- ` bullet lists and `1. ` numbered lists (one level, no nesting)
- `**bold**`, `*italic*`, `[text](/path or https://url)`
- NO tables, images, code blocks, HTML, blockquotes, or backticks inside the body. Escape nothing; just avoid the backtick character entirely.

Length: 850–1,200 words per post. Open with a short hook paragraph (no "In today's fast-paced world"). Use 4–7 `##` sections with concrete, actionable advice: checklists, example schedules, scripts owners can copy, simple math examples. End with a `## The bottom line` (or similar) section.

## Honesty rules (important)
- No invented statistics, studies, survey numbers, customer names, testimonials or quotes. Illustrative examples are fine if clearly hypothetical ("Say you run four techs…").
- No legal, tax, licensing or code claims with specifics (no rebate amounts, no NJ law citations). Keep it general ("check your state's rules").
- Not every post needs to mention the product. Mention Cloud Dispatch Ops at most once or twice, naturally, usually near the end, and ONLY with real features below. Optional closing line linking to [start a free 14-day trial](/signup).
- Never disparage named competitors.

## What Cloud Dispatch Ops actually does (only claim these)
- Web dispatch board: new jobs land in Unassigned; owner/dispatcher assigns to a technician; columns by status; "Completed Today".
- Technician mobile app runs in the phone's browser (add to home screen) — nothing to download from an app store. Techs see their jobs and tap En route → Arrived → Complete.
- Location is recorded only when a tech taps en route, arrived or complete — no all-day tracking; techs opt in. Crew location map shows each tech's latest position and earlier stops today.
- Job photos and customer signatures captured on the phone at close-out.
- Job prices: estimate entered when the job is created; final amount entered by the tech at close-out with paid/unpaid and payment method (owner can hide prices from techs). Today's Revenue card; Revenue report by day, by technician, by job type, unpaid jobs, estimate vs. actual.
- Reports and CSV export; custom job types (Growth plan and up).
- Pricing by technician count, unlimited jobs: Starter $99/mo (up to 5 techs), Growth $149/mo (up to 10), Professional $225/mo (up to 40). 14-day free trial, no credit card. Cancel anytime.
- It does NOT do: customer text/SMS notifications, invoicing, QuickBooks sync, route optimization, inventory, payroll, online booking. Don't imply it does.

Internal links you may use: /signup, /help, /contact, /about, and other posts as /blog/<slug> (from the master list below — only link slugs from that list).

## Master slug list (all 30 posts, for cross-linking)
how-to-dispatch-hvac-technicians, whiteboard-to-dispatch-software, handle-emergency-service-calls, how-many-jobs-per-technician-per-day, dispatch-spreadsheet-vs-software, morning-dispatch-checklist, reduce-drive-time-between-service-calls, handle-reschedules-and-no-shows, assign-jobs-by-technician-skill, should-the-owner-dispatch,
hvac-heating-season-call-surge, frozen-pipe-calls-winter-playbook, electrical-contractor-scheduling-tips, spring-ac-tune-up-season-planning, hiring-your-first-technician, maintenance-agreement-scheduling, scheduling-multi-day-install-jobs, summer-ac-emergency-triage, planning-service-area-zones, after-hours-on-call-rotation,
estimate-vs-final-price-tracking, getting-paid-on-site, job-photos-and-customer-signatures, field-service-kpis-small-business, daily-revenue-per-technician, onboarding-new-technicians, technician-location-tracking-privacy, customer-communication-on-the-way, choosing-field-service-software, improve-first-time-fix-rate
