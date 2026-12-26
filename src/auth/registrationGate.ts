import { isSupabaseConfigured } from '../lib/supabase';

export type ApprovedPolicyDocuments = {
  termsUrl: string;
  termsVersion: string;
  privacyUrl: string;
  privacyVersion: string;
};

function approvedDocumentUrl(value: string | undefined): string | null {
  if (!value || !URL.canParse(value)) {
    return null;
  }

  const url = new URL(value);
  if (url.protocol !== 'https:' || url.hostname === 'example.invalid') {
    return null;
  }

  return url.toString();
}

function approvedVersion(value: string | undefined): string | null {
  const version = value?.trim();
  if (!version || /^(your-|replace-|placeholder)/i.test(version)) {
    return null;
  }
  return version;
}

const termsUrl = approvedDocumentUrl(import.meta.env.VITE_CITIZEN_TERMS_URL);
const termsVersion = approvedVersion(import.meta.env.VITE_CITIZEN_TERMS_VERSION);
const privacyUrl = approvedDocumentUrl(import.meta.env.VITE_CITIZEN_PRIVACY_URL);
const privacyVersion = approvedVersion(import.meta.env.VITE_CITIZEN_PRIVACY_VERSION);

export const approvedPolicyDocuments: ApprovedPolicyDocuments | null =
  termsUrl && termsVersion && privacyUrl && privacyVersion &&
  import.meta.env.VITE_CITIZEN_POLICY_DOCUMENTS_APPROVED === 'true'
    ? { termsUrl, termsVersion, privacyUrl, privacyVersion }
    : null;

export const registrationBlockers = [
  ...(!isSupabaseConfigured
    ? ['Supabase project configuration is missing or is not a public anon/publishable key.']
    : []),
  ...(!approvedPolicyDocuments
    ? ['Finalized Terms of Use and Privacy Policy URLs and versions are not approved.']
    : []),
  ...(import.meta.env.VITE_CITIZEN_SECURITY_REVIEW_VERIFIED !== 'true'
    ? ['Database security and end-to-end authentication checks have not been verified.']
    : []),
  ...(import.meta.env.VITE_CITIZEN_REGISTRATION_ENABLED !== 'true'
    ? ['Public registration is explicitly disabled.']
    : []),
];

export const isCitizenRegistrationEnabled = registrationBlockers.length === 0;
