import React from 'react';

/* Simple drawn phones for the home-screen steps on /tech/welcome. Generic
   drawings rather than real screenshots: they stay correct across OS versions
   and carry no third-party artwork. The gold ring marks where to tap. */

const NAVY = '#21518B';
const AMBER = '#F3BA5A';
const INK = '#374151';
const LINE = '#E5E7EB';

let frameId = 0;
const Frame = ({ children, label }) => {
  const clip = `phone-screen-${++frameId}`;
  return (
  <figure className="flex flex-col items-center">
    <svg viewBox="0 0 160 300" className="w-36 sm:w-40 h-auto drop-shadow-md" role="img" aria-label={label}>
      <defs><clipPath id={clip}><rect x="8" y="8" width="144" height="284" rx="19" /></clipPath></defs>
      <rect x="2" y="2" width="156" height="296" rx="24" fill="#111827" />
      <rect x="8" y="8" width="144" height="284" rx="19" fill="#fff" />
      <g clipPath={`url(#${clip})`}>{children}</g>
      <rect x="58" y="13" width="44" height="9" rx="4.5" fill="#111827" />
    </svg>
    <figcaption className="mt-2 text-xs font-semibold text-gray-500 text-center max-w-[10rem]">{label}</figcaption>
  </figure>
  );
};

/* A stand-in web page: our navy header and a few job cards. */
const Page = ({ top = 30, bottom = 250 }) => (
  <g>
    <rect x="8" y={top} width="144" height="26" fill={NAVY} />
    <circle cx="22" cy={top + 13} r="6" fill="#fff" />
    <rect x="32" y={top + 9} width="56" height="8" rx="4" fill="#fff" opacity="0.9" />
    {[0, 1, 2].map((i) => (
      top + 36 + i * 38 + 30 < bottom && (
        <g key={i}>
          <rect x="16" y={top + 36 + i * 38} width="128" height="30" rx="6" fill="#F3F6FA" stroke={LINE} />
          <rect x="24" y={top + 44 + i * 38} width="60" height="6" rx="3" fill={INK} opacity="0.7" />
          <rect x="24" y={top + 54 + i * 38} width="88" height="5" rx="2.5" fill={INK} opacity="0.3" />
        </g>
      )
    ))}
  </g>
);

const Tap = ({ cx, cy, r = 13 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r + 5} fill={AMBER} opacity="0.25">
      <animate attributeName="r" values={`${r + 2};${r + 8};${r + 2}`} dur="1.8s" repeatCount="indefinite" />
    </circle>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={AMBER} strokeWidth="3" />
  </g>
);

/* iOS-style share glyph: box with an arrow up. */
const ShareGlyph = ({ x, y, color = NAVY }) => (
  <g stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${x - 5} ${y - 1} v8 h10 v-8`} />
    <path d={`M${x} ${y + 3} v-11 M${x - 3.5} ${y - 4.5} L${x} ${y - 8} L${x + 3.5} ${y - 4.5}`} />
  </g>
);

export const IphoneShareStep = () => (
  <Frame label="b. Tap Share at the bottom">
    <Page top={28} bottom={246} />
    {/* address bar + toolbar */}
    <rect x="8" y="238" width="144" height="54" fill="#F9FAFB" />
    <rect x="20" y="244" width="120" height="16" rx="8" fill="#E5E7EB" />
    <rect x="52" y="250" width="56" height="4" rx="2" fill="#9CA3AF" />
    <g stroke="#9CA3AF" strokeWidth="1.8" fill="none" strokeLinecap="round">
      <path d="M28 271 l-5 5 l5 5" /><path d="M48 271 l5 5 l-5 5" />
      <rect x="104" y="270" width="12" height="11" rx="2" /><rect x="126" y="270" width="12" height="11" rx="2" />
    </g>
    <ShareGlyph x={80} y={277} />
    <Tap cx={80} cy={275} />
  </Frame>
);

export const IphoneAddStep = () => (
  <Frame label="c. Tap Add to Home Screen">
    <Page top={28} bottom={120} />
    <rect x="8" y="110" width="144" height="182" fill="#000" opacity="0.25" />
    <rect x="8" y="128" width="144" height="164" rx="14" fill="#F3F4F6" />
    <rect x="66" y="134" width="28" height="4" rx="2" fill="#D1D5DB" />
    {['Copy', 'Add to Reading List', 'Add to Home Screen', 'Add Bookmark'].map((t, i) => {
      const y = 148 + i * 30;
      const hit = i === 2;
      return (
        <g key={t}>
          <rect x="16" y={y} width="128" height="24" rx="6" fill={hit ? '#FFF7E6' : '#fff'} stroke={hit ? AMBER : 'none'} strokeWidth="2" />
          <text x="22" y={y + 16} fontSize={hit ? 8.8 : 9.5} fontFamily="system-ui, -apple-system, sans-serif" fontWeight={hit ? 700 : 400} fill={INK}>{t}</text>
          {hit && <g stroke={INK} strokeWidth="1.4" fill="none"><rect x="124" y={y + 6} width="12" height="12" rx="2.5" /><path d={`M130 ${y + 9} v6 M127 ${y + 12} h6`} /></g>}
        </g>
      );
    })}
  </Frame>
);

export const AndroidMenuStep = () => (
  <Frame label="b. Tap the ⋮ menu">
    {/* chrome address bar at the top */}
    <rect x="8" y="26" width="144" height="26" fill="#F9FAFB" />
    <rect x="16" y="31" width="112" height="16" rx="8" fill="#E5E7EB" />
    <rect x="30" y="37" width="60" height="4" rx="2" fill="#9CA3AF" />
    <g fill={NAVY}><circle cx="141" cy="33" r="1.8" /><circle cx="141" cy="39" r="1.8" /><circle cx="141" cy="45" r="1.8" /></g>
    <Tap cx={141} cy={39} r={10} />
    <Page top={52} bottom={288} />
  </Frame>
);

export const AndroidAddStep = () => (
  <Frame label="c. Tap Add to Home screen or Install app">
    <rect x="8" y="26" width="144" height="26" fill="#F9FAFB" />
    <rect x="16" y="31" width="112" height="16" rx="8" fill="#E5E7EB" />
    <Page top={52} bottom={288} />
    <rect x="40" y="34" width="108" height="146" rx="8" fill="#fff" stroke={LINE} />
    {['New tab', 'Bookmarks', 'History', 'Add to Home screen', 'Settings'].map((t, i) => {
      const y = 40 + i * 27;
      const hit = i === 3;
      return (
        <g key={t}>
          <rect x="44" y={y} width="100" height="22" rx="5" fill={hit ? '#FFF7E6' : '#fff'} stroke={hit ? AMBER : 'none'} strokeWidth="2" />
          <text x="50" y={y + 14.5} fontSize="8.5" fontFamily="system-ui, Roboto, sans-serif" fontWeight={hit ? 700 : 400} fill={INK}>{t}</text>
        </g>
      );
    })}
  </Frame>
);
