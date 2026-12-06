import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { IphoneShareStep, IphoneAddStep, AndroidMenuStep, AndroidAddStep } from './PhoneGuides';
import { FiMail, FiSmartphone, FiLogIn, FiShare, FiMoreVertical, FiPlusSquare, FiCheckCircle } from 'react-icons/fi';

/* Where an invited technician lands, from the owner's text message or from the
   "set your password" email (its continue link). Three steps: password, home
   screen, sign in. Public page: it holds no account data. */

const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const detectPlatform = () => {
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iphone';
  if (/Android/i.test(ua)) return 'android';
  return 'iphone';
};

const Step = ({ n, icon: Icon, title, children }) => (
  <div className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-200 p-6">
    <div className="flex items-center gap-3">
      <span className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-amber text-brand-navyDark font-extrabold">{n}</span>
      <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><Icon className="h-5 w-5 text-brand-navy" /> {title}</h2>
    </div>
    <div className="mt-4 text-[15px] text-gray-700 leading-relaxed">{children}</div>
  </div>
);

const TechWelcome = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const [platform, setPlatform] = useState(detectPlatform());
  const [installEvent, setInstallEvent] = useState(null);
  const [installed, setInstalled] = useState(false);

  // Opened from the home-screen icon: go straight to the app.
  useEffect(() => {
    if (isStandalone()) navigate('/app', { replace: true });
  }, [navigate]);

  // Android Chrome offers a one-tap install prompt.
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallEvent(e); };
    const onInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!installEvent) return;
    installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === 'accepted') setInstalled(true);
    setInstallEvent(null);
  };

  const signInUrl = email ? `/tech?email=${encodeURIComponent(email)}` : '/tech';

  return (
    <div className="min-h-screen bg-[#EEF3F9]">
      <header className="bg-gradient-to-b from-brand-navyDark to-brand-navy text-white">
        <div className="max-w-xl mx-auto px-5 pt-8 pb-10 text-center">
          <img src="/logo.png" alt="" width="56" height="56" className="h-14 w-14 rounded-xl bg-white mx-auto" />
          <h1 className="font-display mt-5 text-3xl font-extrabold tracking-[-0.01em]">Welcome to the team!</h1>
          <p className="mt-3 text-blue-100">
            Your company uses Cloud Dispatch Ops to send you jobs. You'll be set up in about 2 minutes.
            There's nothing to download from an app store.
          </p>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-5 -mt-5 pb-12 space-y-4">
        <Step n="1" icon={FiMail} title="Choose your password">
          <p>
            Check your email{email ? <> (<span className="font-semibold">{email}</span>)</> : ''} for a message about
            setting your password, and tap the link in it. Don't see it? Check your spam folder.
          </p>
          <p className="mt-2 text-gray-600">You can also sign in with the temporary password your manager sent you.</p>
        </Step>

        <Step n="2" icon={FiSmartphone} title="Put it on your home screen">
          <div className="inline-flex rounded-lg bg-gray-100 p-1 text-sm font-semibold">
            {[['iphone', 'iPhone'], ['android', 'Android']].map(([k, label]) => (
              <button
                key={k}
                onClick={() => setPlatform(k)}
                className={`px-4 py-1.5 rounded-md transition ${platform === k ? 'bg-white shadow text-brand-navy' : 'text-gray-600'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {platform === 'iphone' ? (
            <>
            <ol className="mt-4 space-y-3">
              <li className="flex gap-3"><span className="font-bold text-brand-navy">a.</span><span>Open this page in <strong>Safari</strong> (the blue compass app).</span></li>
              <li className="flex gap-3"><span className="font-bold text-brand-navy">b.</span><span>Tap the <strong>Share</strong> button <FiShare className="inline h-4 w-4 -mt-1" /> at the bottom of the screen.</span></li>
              <li className="flex gap-3"><span className="font-bold text-brand-navy">c.</span><span>Scroll down and tap <strong>Add to Home Screen</strong> <FiPlusSquare className="inline h-4 w-4 -mt-1" />, then <strong>Add</strong>.</span></li>
            </ol>
            <div className="mt-5 flex justify-center gap-4 sm:gap-6">
              <IphoneShareStep />
              <IphoneAddStep />
            </div>
            </>
          ) : (
            <div className="mt-4">
              {installed ? (
                <p className="flex items-center gap-2 font-semibold text-green-700"><FiCheckCircle /> Added to your home screen.</p>
              ) : installEvent ? (
                <button onClick={install} className="w-full bg-brand-navy text-white py-3 rounded-lg font-bold hover:bg-brand-navyDark transition">
                  Add to Home Screen
                </button>
              ) : (
                <ol className="space-y-3">
                  <li className="flex gap-3"><span className="font-bold text-brand-navy">a.</span><span>Open this page in <strong>Chrome</strong>.</span></li>
                  <li className="flex gap-3"><span className="font-bold text-brand-navy">b.</span><span>Tap the menu <FiMoreVertical className="inline h-4 w-4 -mt-1" /> in the top corner.</span></li>
                  <li className="flex gap-3"><span className="font-bold text-brand-navy">c.</span><span>Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.</span></li>
                </ol>
              )}
              {!installed && !installEvent && (
                <div className="mt-5 flex justify-center gap-4 sm:gap-6">
                  <AndroidMenuStep />
                  <AndroidAddStep />
                </div>
              )}
            </div>
          )}
          <p className="mt-4 text-gray-600">A Cloud Dispatch Ops icon appears on your home screen. Tap it any time to see your jobs.</p>
        </Step>

        <Step n="3" icon={FiLogIn} title="Sign in and see your jobs">
          <Link
            to={signInUrl}
            className="block w-full text-center bg-brand-amber text-brand-navyDark py-3.5 rounded-lg font-bold hover:bg-[#F6C977] transition"
          >
            Sign in
          </Link>
          <p className="mt-3 text-gray-600">
            Use the email your manager added you with. You'll stay signed in on this phone.
          </p>
        </Step>

        <p className="text-center text-sm text-gray-500">
          Trouble getting in? Ask your manager to resend your invite, or <Link to="/contact" className="underline">contact us</Link>.
        </p>
      </main>
    </div>
  );
};

export default TechWelcome;
