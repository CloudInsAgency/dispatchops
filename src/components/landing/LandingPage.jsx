import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiCheckCircle, FiCheck, FiTruck, FiClock, FiUsers, FiBarChart2, FiSmartphone,
  FiArrowRight, FiPlayCircle, FiChevronDown, FiMapPin, FiDatabase,
} from 'react-icons/fi';
import { Fan, Droplets, Zap } from 'lucide-react';
import { PRICING_TIERS } from '../../config/config';

const DEMO_URL = 'https://youtu.be/Ha8-2Tj_o10';

/* Visible FAQ. index.html carries the same questions as FAQPage structured
   data and in the no-JS fallback copy; keep all three in step. */
export const FAQS = [
  {
    q: 'Do my technicians need to download an app?',
    a: 'No. There is nothing to install from an app store. Technicians sign in from the browser on their phone at clouddispatchops.com/tech. When you add a technician, they get an email to set their own password.',
  },
  {
    q: 'What happens when the 14-day free trial ends?',
    a: 'You choose a plan to keep dispatching. No credit card is needed to start the trial, so nothing is charged unless you subscribe.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Cancel from the Billing page whenever you like. Cancellation takes effect at the end of the month you have already paid for, and there are no cancellation fees.',
  },
  {
    q: 'Does it track my technicians all day?',
    a: 'No. A location is recorded only at the moment a technician marks a job en route, arrived or complete. Nothing is recorded between jobs, and each technician opts in.',
  },
  {
    q: 'How is pricing worked out?',
    a: 'By the number of technicians, not the number of jobs. Every plan includes unlimited jobs. Starter covers 1-5 technicians, Growth 6-10 and Professional 11-40.',
  },
  {
    q: 'Which businesses is it built for?',
    a: 'HVAC, plumbing and electrical companies, and other field service teams with 1 to 40 technicians who are dispatching from spreadsheets, whiteboards or phone calls today.',
  },
];

const Eyebrow = ({ children, light = false }) => (
  <p className={`text-xs font-bold tracking-[0.2em] uppercase mb-3 ${light ? 'text-brand-amber' : 'text-brand-amberDark'}`}>
    {children}
  </p>
);

const SectionHeading = ({ eyebrow, title, sub, light = false }) => (
  <div className="text-center mb-14 max-w-3xl mx-auto">
    <Eyebrow light={light}>{eyebrow}</Eyebrow>
    <h2 className={`font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.01em] ${light ? 'text-white' : 'text-gray-900'}`}>
      {title}
    </h2>
    {sub && <p className={`mt-4 text-lg ${light ? 'text-blue-100' : 'text-gray-600'}`}>{sub}</p>}
  </div>
);

/* Screenshots are real captures of the product, not mockups. */
const Shot = ({ src, alt, className = '', width, height, priority = false }) => (
  <img
    src={src}
    alt={alt}
    width={width}
    height={height}
    loading={priority ? 'eager' : 'lazy'}
    fetchpriority={priority ? 'high' : undefined}
    decoding="async"
    className={`w-full rounded-xl ring-1 ring-gray-900/10 shadow-2xl shadow-brand-navy/20 ${className}`}
  />
);

const GoldButton = ({ to, children, className = '' }) => (
  <Link
    to={to}
    className={`group inline-flex items-center justify-center gap-2 bg-brand-amber text-brand-navyDark px-7 py-3.5 rounded-lg text-base font-bold hover:bg-[#F6C977] transition shadow-lg shadow-black/10 ${className}`}
  >
    {children}
    <FiArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
  </Link>
);

const TOUR = [
  {
    src: '/shot-tech.jpg', w: 900, h: 1052,
    alt: 'The Add Technician dialog in Cloud Dispatch Ops, collecting full name, email address, phone number and availability status.',
    title: 'Add your crew once',
    body: 'Name, email, phone. Each technician gets an email to set a password, signs in on their phone and shows up on the board as available. No seat negotiation, no setup call.',
  },
  {
    src: '/shot-job.jpg', w: 1000, h: 1130,
    alt: 'The create-job form in Cloud Dispatch Ops, capturing customer name, phone, service address, job type and notes.',
    title: 'Create a job in seconds',
    body: 'Customer, address, job type, notes. It lands in Unassigned and waits for a technician.',
  },
];

const FEATURES = [
  { icon: FiTruck, title: 'Real-Time Job Board', desc: 'See every job and its status at a glance. Drag-and-drop to assign.' },
  { icon: FiMapPin, title: 'Technician Locations', desc: 'See where each technician was at every job status change, plus daily performance.' },
  { icon: FiSmartphone, title: 'Mobile App for Techs', desc: 'Technicians update job status with one tap from their phone. No more phone calls.' },
  { icon: FiClock, title: 'Time Tracking', desc: 'Automatic tracking of travel time, job duration and completion.' },
  { icon: FiBarChart2, title: 'Daily Reports', desc: 'Completion rates, technician utilization, average job times.' },
  { icon: FiDatabase, title: 'Customer Database', desc: 'Store customer info and see full service history instantly.' },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white antialiased overflow-x-hidden">
      {/* Navigation */}
      <nav className="bg-brand-navyDark/95 backdrop-blur sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <img src="/logo.png" alt="" width="36" height="36" className="h-9 w-9 rounded-md bg-white flex-shrink-0" />
              <span className="font-display text-lg sm:text-xl font-extrabold text-white tracking-[-0.01em] truncate">
                Cloud Dispatch Ops
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-[15px] text-blue-100 hover:text-white transition">Features</a>
              <a href="#product" className="text-[15px] text-blue-100 hover:text-white transition">Product</a>
              <a href="#pricing" className="text-[15px] text-blue-100 hover:text-white transition">Pricing</a>
              <a href="#faq" className="text-[15px] text-blue-100 hover:text-white transition">FAQ</a>
              <a href="/blog" className="text-[15px] text-blue-100 hover:text-white transition">Blog</a>
              <Link to="/login" className="text-[15px] text-blue-100 hover:text-white transition">Login</Link>
              <Link
                to="/signup"
                className="bg-brand-amber text-brand-navyDark px-5 py-2.5 rounded-lg text-[15px] font-bold hover:bg-[#F6C977] transition"
              >
                Start Free Trial
              </Link>
            </div>
            <Link
              to="/signup"
              className="md:hidden bg-brand-amber text-brand-navyDark px-4 py-2 rounded-lg text-sm font-bold flex-shrink-0 ml-3"
            >
              Free Trial
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="relative bg-gradient-to-b from-brand-navyDark via-brand-navy to-brand-navy">
        {/* Decoration in its own clipped layer, so the product shot below can
            overhang the header without being cut off. */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-48 left-1/2 -translate-x-1/2 h-[560px] w-[1000px] rounded-full bg-sky-300/15 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20">
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 ring-1 ring-white/20 px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold text-white max-w-full">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-amber flex-shrink-0" />
              <span className="truncate">For HVAC, plumbing &amp; electrical teams</span>
            </span>

            <h1 className="font-display mt-6 text-[2rem] xs:text-4xl sm:text-5xl lg:text-[4rem] font-extrabold text-white leading-[1.1] sm:leading-[1.05] tracking-[-0.01em]">
              Dispatch Software Built By{' '}
              <span className="text-brand-amber">Dispatch Managers</span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto leading-relaxed">
              Stop juggling spreadsheets and phone calls. Assign the day in minutes,
              see every technician's status in real time, and know who is running late
              before the customer calls to tell you.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
              <GoldButton to="/signup">Start 14-Day Free Trial</GoldButton>
              <a
                href={DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white/10 text-white px-7 py-3.5 rounded-lg text-base font-semibold ring-1 ring-white/30 hover:bg-white/20 transition"
              >
                <FiPlayCircle className="h-5 w-5 text-brand-amber" />
                Watch the 2-minute tour
              </a>
            </div>

            <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-blue-100">
              {['No credit card required', 'Cancel anytime', 'Setup in 3 minutes'].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <FiCheck className="h-4 w-4 text-brand-amber" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Product shot tilted back slightly on large screens, overlapping
              the white band below so the page reads as one piece. */}
          <div className="mt-12 sm:mt-16 relative mx-auto max-w-6xl -mb-24 sm:-mb-40 lg:[perspective:2400px]">
            <div className="lg:[transform:rotateX(6deg)] lg:origin-bottom">
              <Shot
                src="/shot-board.jpg"
                alt="The Cloud Dispatch Ops dispatch board: the day's totals, a map of where each technician has been today, and jobs grouped into Unassigned, Scheduled, En Route and In Progress columns."
                width="1800"
                height="1119"
                priority
                className="ring-white/20 shadow-black/40"
              />
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* Trades strip */}
        <section aria-label="Trades we serve" className="bg-white pt-32 sm:pt-52 pb-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
              Built for the trades
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { Icon: Fan, label: 'HVAC dispatch', note: 'Installs, tune-ups & no-heat calls' },
                { Icon: Droplets, label: 'Plumbing dispatch', note: 'Leaks, drains & water heaters' },
                { Icon: Zap, label: 'Electrical dispatch', note: 'Service calls, panels & installs' },
              ].map(({ Icon, label, note }) => (
                <div key={label} className="flex items-center gap-4 rounded-xl border border-gray-200 px-5 py-4">
                  <span className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand-navy text-brand-amber">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-gray-900">{label}</p>
                    <p className="text-sm text-gray-500">{note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Problems */}
        <section className="py-20 sm:py-24 bg-[#EEF3F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="The daily grind" title="Sound Familiar?" sub="We have been there. Here is what we fixed." />
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { problem: '"Where is my technician?"', solution: 'Real-time status on every tech, without picking up the phone.', icon: FiUsers },
                { problem: 'Thirty minutes assigning the day', solution: 'Drag-and-drop the whole board in under five.', icon: FiClock },
                { problem: 'No idea who is actually performing', solution: 'Completion rates and utilization in one click.', icon: FiBarChart2 },
              ].map((item) => (
                <div key={item.problem} className="bg-white p-8 rounded-2xl shadow-sm ring-1 ring-brand-navy/5 hover:shadow-xl hover:shadow-brand-navy/10 hover:-translate-y-0.5 transition">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-amber mb-6 shadow-md shadow-brand-amber/30">
                    <item.icon className="h-7 w-7 text-brand-navyDark" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-gray-900 leading-snug">{item.problem}</h3>
                  <p className="mt-3 text-[15px] text-gray-600 leading-relaxed">{item.solution}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Product tour */}
        <section id="product" className="py-20 sm:py-28 bg-white scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Inside the product"
              title="This is the whole job, start to finish"
              sub="Four screens. No modules to buy, no implementation call."
            />

            <div className="space-y-16 lg:space-y-24">
              {TOUR.map((s, i) => (
                <div key={s.title} className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                  <div className={`max-w-md mx-auto lg:mx-0 w-full ${i % 2 ? 'lg:order-2 lg:justify-self-end' : ''}`}>
                    <Shot src={s.src} alt={s.alt} width={s.w} height={s.h} />
                  </div>
                  <div>
                    <span className="font-display inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-amber text-brand-navyDark text-xl font-extrabold">
                      {i + 1}
                    </span>
                    <h3 className="font-display mt-5 text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-[-0.01em]">{s.title}</h3>
                    <p className="mt-4 text-lg text-gray-600 leading-relaxed">{s.body}</p>
                  </div>
                </div>
              ))}

              <div>
                <div className="max-w-2xl">
                  <span className="font-display inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-amber text-brand-navyDark text-xl font-extrabold">3</span>
                  <h3 className="font-display mt-5 text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-[-0.01em]">See where the crew actually went</h3>
                  <p className="mt-4 text-lg text-gray-600 leading-relaxed">
                    A position is recorded the moment a technician marks a job en route,
                    arrived or complete — so when a customer calls asking where their
                    technician is, you answer from the screen instead of calling the truck.
                    It is not constant tracking: nothing is recorded between jobs, and
                    each technician opts in.
                  </p>
                </div>
                <div className="mt-8">
                  <Shot
                    src="/shot-map.jpg"
                    alt="The dispatch board map panel, showing two technicians' routes for the day with pins marking where each job was marked en route, arrived and completed."
                    width="1800"
                    height="732"
                  />
                </div>
              </div>

              <div className="relative rounded-3xl bg-gradient-to-br from-brand-navy to-brand-navyDark px-8 py-12 sm:px-14 sm:py-14 text-white overflow-hidden">
                <div aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-sky-300/10 blur-3xl" />
                <div className="relative max-w-2xl">
                  <span className="font-display inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-amber text-brand-navyDark text-xl font-extrabold">4</span>
                  <h3 className="font-display mt-5 text-2xl sm:text-3xl font-extrabold leading-snug tracking-[-0.01em]">
                    Then drag it across the board
                  </h3>
                  <p className="mt-4 text-base sm:text-lg text-blue-100 leading-relaxed">
                    Unassigned to Scheduled to En Route to In Progress. The technician sees
                    the change on their phone, and you see their update on the board — which
                    is the entire reason the phone stops ringing.
                  </p>
                  <GoldButton to="/signup" className="mt-8">Try it on your own jobs</GoldButton>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-20 sm:py-24 bg-[#EEF3F9] scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="What you get"
              title="Everything You Need. Nothing You Don't."
              sub="We focused on dispatch, not trying to be your accounting software."
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map((f) => (
                <div key={f.title} className="group bg-white p-7 rounded-2xl shadow-sm ring-1 ring-brand-navy/5 hover:shadow-xl hover:shadow-brand-navy/10 transition">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-navy mb-5 group-hover:bg-brand-amber transition">
                    <f.icon className="h-7 w-7 text-brand-amber group-hover:text-brand-navyDark transition" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-[15px] text-gray-600 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-20 sm:py-24 bg-white scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Pricing" title="Simple, Transparent Pricing" sub="No hidden fees. Cancel anytime. 14-day free trial." />
            <div className="grid md:grid-cols-3 gap-6 items-start max-w-5xl mx-auto">
              {PRICING_TIERS.map((tier) => {
                const pop = tier.popular;
                return (
                  <div
                    key={tier.id}
                    className={`relative rounded-2xl flex flex-col ${
                      pop
                        ? 'bg-gradient-to-b from-brand-navy to-brand-navyDark text-white shadow-2xl shadow-brand-navy/30 md:-mt-4 md:mb-4'
                        : 'bg-white ring-1 ring-gray-200 shadow-sm'
                    }`}
                  >
                    {pop && (
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        <span className="bg-brand-amber text-brand-navyDark px-4 py-1 rounded-full text-xs font-extrabold tracking-wide uppercase whitespace-nowrap shadow">
                          Most Popular
                        </span>
                      </div>
                    )}
                    <div className="p-8 flex flex-col h-full">
                      <h3 className={`font-display text-xl font-bold ${pop ? 'text-white' : 'text-gray-900'}`}>{tier.name}</h3>
                      <p className={`mt-1 text-sm ${pop ? 'text-blue-200' : 'text-gray-500'}`}>{tier.techRange}</p>
                      <div className="mt-5 flex items-baseline gap-1">
                        <span className={`font-display text-5xl font-extrabold tracking-[-0.01em] ${pop ? 'text-white' : 'text-gray-900'}`}>
                          ${tier.price}
                        </span>
                        <span className={pop ? 'text-blue-200' : 'text-gray-500'}>/month</span>
                      </div>
                      <ul className="mt-7 space-y-3 flex-1">
                        {tier.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <span className={`mt-0.5 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${pop ? 'bg-brand-amber' : 'bg-brand-amber/20'}`}>
                              <FiCheck className={`h-3.5 w-3.5 ${pop ? 'text-brand-navyDark' : 'text-brand-amberDark'}`} />
                            </span>
                            <span className={`text-[15px] ${pop ? 'text-blue-50' : 'text-gray-600'}`}>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Link
                        to="/signup"
                        className={`mt-8 block w-full text-center py-3.5 px-6 rounded-lg font-bold transition ${
                          pop
                            ? 'bg-brand-amber text-brand-navyDark hover:bg-[#F6C977]'
                            : 'bg-brand-navy text-white hover:bg-brand-navyDark'
                        }`}
                      >
                        Start Free Trial
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-center mt-10 text-[15px] text-gray-600">
              Auto-upgrades as your team grows. Downgrade anytime with no penalty.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-20 sm:py-24 bg-[#EEF3F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Getting started" title="Get Started in 3 Minutes" />
            <div className="relative grid md:grid-cols-3 gap-10 max-w-5xl mx-auto">
              <div aria-hidden="true" className="hidden md:block absolute top-7 left-[16%] right-[16%] border-t-2 border-dashed border-brand-navy/25" />
              {[
                { step: '1', title: 'Sign Up', desc: 'Enter your company info and choose your plan. No credit card for the 14-day trial.' },
                { step: '2', title: 'Add Your Team', desc: 'Add technicians in seconds. Each one gets an email to set a password and sign in.' },
                { step: '3', title: 'Start Dispatching', desc: 'Create jobs, assign techs, and watch updates happen in real time.' },
              ].map((item) => (
                <div key={item.step} className="relative text-center">
                  <div className="font-display w-14 h-14 bg-brand-navy text-brand-amber rounded-full flex items-center justify-center text-xl font-extrabold mx-auto mb-5 ring-8 ring-[#EEF3F9]">
                    {item.step}
                  </div>
                  <h3 className="font-display text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-[15px] text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ. Native <details>: works without JavaScript, keyboard
            accessible, and the answers are in the HTML for crawlers. */}
        <section id="faq" className="py-20 sm:py-24 bg-white scroll-mt-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Questions" title="Frequently Asked Questions" />
            <div className="divide-y divide-gray-200 border-y border-gray-200">
              {FAQS.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                    <h3 className="font-display text-lg font-bold text-gray-900">{f.q}</h3>
                    <FiChevronDown className="h-5 w-5 flex-shrink-0 text-brand-navy transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-[15px] text-gray-600 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 text-center text-[15px] text-gray-600">
              Something else? <Link to="/contact" className="font-semibold text-brand-navy underline underline-offset-4 hover:text-brand-navyDark">Contact us</Link> or visit the{' '}
              <Link to="/help" className="font-semibold text-brand-navy underline underline-offset-4 hover:text-brand-navyDark">Help Center</Link>.
            </p>
          </div>
        </section>

        {/* Final CTA. States what the product is built to do; no customer
            claims until there are named customers to cite. */}
        <section className="relative py-20 sm:py-24 bg-gradient-to-br from-brand-navy to-brand-navyDark overflow-hidden">
          <div aria-hidden="true" className="absolute -top-32 left-1/2 -translate-x-1/2 h-80 w-[700px] rounded-full bg-sky-300/10 blur-3xl" />
          <div className="relative max-w-3xl mx-auto text-center px-4">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white mb-5 tracking-[-0.01em]">
              Ready to Stop the Chaos?
            </h2>
            <p className="text-lg text-blue-100 mb-9 leading-relaxed">
              Built for HVAC, plumbing and electrical teams — by someone who ran
              dispatch for fifteen years and got tired of the spreadsheet.
            </p>
            <GoldButton to="/signup" className="px-8 py-4">Start Your Free Trial</GoldButton>
            <p className="mt-5 text-sm text-blue-200">
              14 days free · No credit card required · Cancel anytime
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0F2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <img src="/logo.png" alt="" width="32" height="32" className="h-8 w-8 rounded-md bg-white" />
                <span className="font-display text-lg font-extrabold">Cloud Dispatch Ops</span>
              </div>
              <p className="text-[15px] text-blue-200/80 leading-relaxed">
                Dispatch software built by dispatch managers.
              </p>
            </div>
            {[
              { h: 'Product', links: [['#features', 'Features'], ['#product', 'Product tour'], ['#pricing', 'Pricing'], ['#faq', 'FAQ'], ['/signup', 'Sign Up']] },
              { h: 'Support', links: [['/help', 'Help Center'], ['/contact', 'Contact Us'], ['/status', 'System Status']] },
              { h: 'Company', links: [['/about', 'About'], ['/blog', 'Blog'], ['/privacy', 'Privacy Policy'], ['/terms', 'Terms of Service']] },
            ].map((col) => (
              <div key={col.h}>
                <h4 className="font-semibold mb-4 text-sm tracking-wide uppercase text-brand-amber">{col.h}</h4>
                <ul className="space-y-2.5 text-[15px] text-blue-200/80">
                  {col.links.map(([href, label]) => (
                    <li key={label}>
                      {href.startsWith('#') || href === '/blog'
                        ? <a href={href} className="hover:text-white transition">{label}</a>
                        : <Link to={href} className="hover:text-white transition">{label}</Link>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 mt-12 pt-8 text-center text-[15px] text-blue-200/70">
            <p>&copy; {new Date().getFullYear()} Cloud Dispatch Ops. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
