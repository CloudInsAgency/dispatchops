import React, { useState } from 'react';
import { FiMessageSquare, FiCopy, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { inviteMessage } from '../../utils/techInvite';

/* Shown after an owner adds a technician: one tap to text or copy the invite. */
const InviteShare = ({ name, email, password }) => {
  const { userProfile } = useAuth();
  const [copied, setCopied] = useState(false);
  const message = inviteMessage({ name, email, password, company: userProfile?.company?.name });

  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };

  return (
    <div className="rounded-lg border border-brand-navy/20 bg-[#EEF3F9] p-4">
      <p className="font-semibold text-gray-900">Send {name?.split(' ')[0] || 'them'} their invite</p>
      <p className="mt-1 text-sm text-gray-600">
        We emailed {email} a link to set a password. Texting the invite too gets them set up faster: it has a
        welcome page that shows them how to put the app on their home screen.
      </p>
      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <a
          href={`sms:?&body=${encodeURIComponent(message)}`}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-navy text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-brand-navyDark transition"
        >
          <FiMessageSquare /> Text the invite
        </a>
        <button
          type="button"
          onClick={copy}
          className="flex-1 inline-flex items-center justify-center gap-2 bg-white border border-gray-300 px-4 py-2.5 rounded-lg font-semibold text-gray-800 hover:bg-gray-50 transition"
        >
          {copied ? <><FiCheckCircle className="text-green-600" /> Copied</> : <><FiCopy /> Copy invite message</>}
        </button>
      </div>
    </div>
  );
};

export default InviteShare;
