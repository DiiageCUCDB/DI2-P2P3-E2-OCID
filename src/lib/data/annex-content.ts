import type { AnnexContent, AnnexKind } from '@/types'

export const ANNEX_CONTENT: Record<AnnexKind, AnnexContent> = {
  terms: {
    title: 'Terms of use',
    updated: 'Last updated November 1, 2026',
    sections: [
      {
        heading: '1. Acceptable use',
        body: "AccessFlow is provided for the administration of your organization's identities and applications. You agree not to share your credentials or to attempt to access data you are not authorized to view.",
      },
      {
        heading: '2. Accounts and security',
        body: 'You are responsible for activity under your account. Enable multi-factor authentication or a passkey and report any suspicious sign-in to your administrator immediately.',
      },
      {
        heading: '3. Availability',
        body: 'We aim for high availability but do not guarantee uninterrupted service. Planned maintenance is announced in advance on the status page.',
      },
      {
        heading: '4. Changes',
        body: 'These terms may be updated from time to time. Continued use of the console after a change means you accept the new terms.',
      },
    ],
  },
  privacy: {
    title: 'Privacy & cookies',
    updated: 'Last updated November 1, 2026',
    sections: [
      {
        heading: 'Data we process',
        body: 'We process your name, email address, roles and sign-in events (date, IP address, application) to operate and secure the service.',
      },
      {
        heading: 'Cookies',
        body: 'AccessFlow uses only essential cookies for your session and for the sign-in flow. No advertising or cross-site tracking cookies are used.',
      },
      {
        heading: 'Retention',
        body: 'Audit logs are kept for 12 months, then deleted or anonymized. Account data is removed within 30 days of account deletion.',
      },
      {
        heading: 'Your rights',
        body: 'You can ask your administrator to access, correct or delete your personal data.',
      },
    ],
  },
  help: {
    title: 'Help',
    updated: 'Sign-in troubleshooting',
    sections: [
      {
        heading: 'My account is locked',
        body: 'Accounts are locked after repeated failed sign-ins. Contact your administrator to unlock it.',
      },
      {
        heading: 'Using a passkey or authenticator code',
        body: 'After entering your password, choose a second step: a passkey (fingerprint, Face ID or security key) or the 6-digit code from your authenticator app.',
      },
    ],
  },
}
