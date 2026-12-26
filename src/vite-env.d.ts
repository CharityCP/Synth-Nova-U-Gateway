/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly BASE_URL: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_CITIZEN_TERMS_URL?: string;
  readonly VITE_CITIZEN_TERMS_VERSION?: string;
  readonly VITE_CITIZEN_PRIVACY_URL?: string;
  readonly VITE_CITIZEN_PRIVACY_VERSION?: string;
  readonly VITE_CITIZEN_POLICY_DOCUMENTS_APPROVED?: string;
  readonly VITE_CITIZEN_SECURITY_REVIEW_VERIFIED?: string;
  readonly VITE_CITIZEN_REGISTRATION_ENABLED?: string;
}
