import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../config/firebase';

/* Technician invites. The "set your password" email is Firebase's password
   reset email; its continue link brings the tech to /tech/welcome afterwards. */

export const welcomeUrl = (email) =>
  `${window.location.origin}/tech/welcome${email ? `?email=${encodeURIComponent(email)}` : ''}`;

export async function sendTechInviteEmail(email) {
  try {
    await sendPasswordResetEmail(auth, email, { url: welcomeUrl(email) });
  } catch (e) {
    // e.g. the continue domain is not on Firebase's authorized list: still
    // send the plain email rather than none at all.
    console.warn('Invite email with welcome link failed, sending plain reset email:', e?.code || e);
    await sendPasswordResetEmail(auth, email);
  }
}

export const inviteMessage = ({ name, email, password, company }) =>
  [
    `Hi ${name?.split(' ')[0] || 'there'}, ${company || 'we'} now send${company ? 's' : ''} jobs through Cloud Dispatch Ops.`,
    `Get set up in 2 minutes (no app store needed): ${welcomeUrl(email)}`,
    `Login email: ${email}`,
    password ? `Temporary password: ${password}` : null,
    `You'll also get an email to choose your own password.`,
  ].filter(Boolean).join('\n');
