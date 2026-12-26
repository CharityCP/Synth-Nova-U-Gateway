import { useEffect, useState, type FormEvent } from 'react';
import type { ReactNode } from 'react';
import type {
  CitizenOrientationProgress,
  CitizenProfile,
} from '../lib/database.types';
import {
  isSupabaseConfigured,
  supabase,
  supabaseSetupMessage,
} from '../lib/supabase';
import { SiteFooter, SiteHeader } from '../components/SiteChrome';
import { useAuth } from './AuthProvider';
import { accountUrl, authRedirectUrl, type AccountMode } from './authUrls';
import {
  approvedPolicyDocuments,
  isCitizenRegistrationEnabled,
  registrationBlockers,
  type ApprovedPolicyDocuments,
} from './registrationGate';

type Feedback = {
  kind: 'error' | 'success';
  message: string;
};

const accountModes: AccountMode[] = [
  'register',
  'login',
  'recover',
  'reset',
  'callback',
  'dashboard',
];

function readAccountMode(): AccountMode {
  const requestedMode = new URLSearchParams(window.location.search).get('mode');
  return accountModes.find((mode) => mode === requestedMode) ?? 'login';
}

function AccountShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader accountPage />
      <main className="content-shell account-main" id="main-content">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

function AuthForm({
  mode,
  isSubmitting,
  onSubmit,
  feedback,
  policyDocuments,
}: {
  mode: Extract<AccountMode, 'register' | 'login' | 'recover' | 'reset'>;
  isSubmitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  feedback: Feedback | null;
  policyDocuments: ApprovedPolicyDocuments | null;
}) {
  const title = {
    register: 'Become a Citizen',
    login: 'Citizen Login',
    recover: 'Recover your password',
    reset: 'Set a new password',
  }[mode];

  return (
    <section className="account-card" aria-labelledby="account-title">
      <p className="eyebrow">Secure Citizen access</p>
      <h1 id="account-title">{title}</h1>
      <p className="account-description">
        {mode === 'register' &&
          'Create a Citizen account with email confirmation. Faction membership is not required.'}
        {mode === 'login' && 'Sign in to continue to your Level 0 Citizen Dashboard.'}
        {mode === 'recover' &&
          'Enter your email and, if an account is eligible, we will send a password recovery link.'}
        {mode === 'reset' &&
          'Choose a new password for your Citizen account.'}
      </p>
      <form className="account-form" onSubmit={onSubmit}>
        {mode === 'register' && (
          <label>
            Display name
            <input
              type="text"
              name="displayName"
              autoComplete="nickname"
              maxLength={80}
              required
            />
          </label>
        )}
        {mode !== 'reset' && (
          <label>
            Email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
            />
          </label>
        )}
        {(mode === 'register' || mode === 'login') && (
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              minLength={8}
              required
            />
          </label>
        )}
        {mode === 'register' && (
          <label>
            Confirm password
            <input
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
        )}
        {mode === 'reset' && (
          <>
            <label>
              New password
              <input
                type="password"
                name="newPassword"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            <label>
              Confirm new password
              <input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
          </>
        )}
        {mode === 'register' && policyDocuments && (
          <label className="consent-control">
            <input type="checkbox" name="policyConsent" required />
            <span>
              I agree to the{' '}
              <a href={policyDocuments.termsUrl} target="_blank" rel="noreferrer">
                Terms of Use
              </a>{' '}
              (version {policyDocuments.termsVersion}) and{' '}
              <a href={policyDocuments.privacyUrl} target="_blank" rel="noreferrer">
                Privacy Policy
              </a>{' '}
              (version {policyDocuments.privacyVersion}).
            </span>
          </label>
        )}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : {
            register: 'Create Citizen account',
            login: 'Sign in',
            recover: 'Send recovery link',
            reset: 'Update password',
          }[mode]}
        </button>
        {feedback && (
          <p
            className={`auth-feedback auth-feedback--${feedback.kind}`}
            role={feedback.kind === 'error' ? 'alert' : 'status'}
            aria-live={feedback.kind === 'error' ? 'assertive' : 'polite'}
          >
            {feedback.message}
          </p>
        )}
      </form>
      <div className="account-links">
        {mode !== 'register' && <a href={accountUrl('register')}>Create an account</a>}
        {mode !== 'login' && (
          <a href={accountUrl('login')}>Return to sign in</a>
        )}
        {mode === 'login' && <a href={accountUrl('recover')}>Forgot your password?</a>}
        {mode === 'register' && (
          <a href={accountUrl('login')}>Already a Citizen? Sign in.</a>
        )}
      </div>
      <p className="privacy-note">
        Email and display name are sent to Supabase only when you submit a
        configured account form. Passwords are handled by Supabase Auth and are
        never written to Gateway profile records.
      </p>
    </section>
  );
}

const dashboardDoors = [
  {
    name: 'Synth Nova Archive',
    description: 'Explore the chronicles, characters, and pivotal records.',
    status: 'available',
    href: 'https://synth-nova-archive.netlify.app',
  },
  {
    name: 'Ask Synth Nova',
    description: 'Visit the independent question-and-answer experience.',
    status: 'available',
    href: 'https://charitycp.github.io/Ask-Synth-Nova/',
  },
  {
    name: 'Ætherian Codexus',
    description: 'Explore the language, glyphs, and cultural connections.',
    status: 'available',
    href: 'https://aetherian-codexus.netlify.app/',
  },
  {
    name: 'Pivotal Event Simulator',
    description: 'A future experience planned for a later transmission.',
    status: 'coming-soon',
  },
] as const;

function CitizenDashboard({
  userId,
  onSignOut,
  feedback,
  isSubmitting,
}: {
  userId: string;
  onSignOut: () => void;
  feedback: Feedback | null;
  isSubmitting: boolean;
}) {
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [progress, setProgress] = useState<CitizenOrientationProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [progressError, setProgressError] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setIsLoading(false);
      setProfileError(supabaseSetupMessage);
      return;
    }

    let active = true;
    setIsLoading(true);

    async function loadCitizenRecords(client: NonNullable<typeof supabase>) {
      const [profileResult, progressResult] = await Promise.all([
        client
          .from('citizen_profiles')
          .select('user_id,citizen_identifier,display_name,registered_at,level,clearance,roles')
          .maybeSingle(),
        client
          .from('citizen_orientation_progress')
          .select('user_id,status,assessment_version,started_at,completed_at')
          .maybeSingle(),
      ]);

      if (!active) {
        return;
      }

      if (profileResult.error) {
        setProfileError(profileResult.error.message);
      } else if (!profileResult.data) {
        setProfileError('Your Citizen profile is not available yet. Please try again later.');
      } else {
        setProfile(profileResult.data);
      }

      if (progressResult.error) {
        setProgressError(progressResult.error.message);
      } else {
        setProgress(progressResult.data);
      }

      setIsLoading(false);
    }

    void loadCitizenRecords(client).catch((error: unknown) => {
      if (!active) {
        return;
      }
      setProfileError(
        error instanceof Error
          ? error.message
          : 'Citizen records could not be loaded.',
      );
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <section className="dashboard-section" aria-labelledby="dashboard-title">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">Citizen orientation</p>
          <h1 id="dashboard-title">Citizen Dashboard</h1>
        </div>
        <button type="button" className="button-link-secondary" onClick={onSignOut} disabled={isSubmitting}>
          {isSubmitting ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
      {feedback && (
        <p
          className={`auth-feedback auth-feedback--${feedback.kind}`}
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          aria-live={feedback.kind === 'error' ? 'assertive' : 'polite'}
        >
          {feedback.message}
        </p>
      )}
      {isLoading ? (
        <p className="dashboard-loading" role="status">Loading your Citizen records…</p>
      ) : (
        <>
          {profileError && <p className="auth-feedback auth-feedback--error" role="alert">{profileError}</p>}
          {profile && (
            <section className="citizen-summary" aria-label="Citizen profile">
              <p><span>Citizen</span><strong>{profile.display_name}</strong></p>
              <p><span>Identifier</span><strong>{profile.citizen_identifier}</strong></p>
              <p><span>Registered</span><strong>{new Date(profile.registered_at).toLocaleDateString()}</strong></p>
              <p><span>Progression</span><strong>Level {profile.level}</strong></p>
            </section>
          )}
          <section className="orientation-progress" aria-labelledby="orientation-title">
            <div>
              <p className="eyebrow">Orientation assessment</p>
              <h2 id="orientation-title">Your starting point</h2>
              {progressError ? (
                <p className="auth-feedback auth-feedback--error" role="alert">{progressError}</p>
              ) : (
                <p>
                  {progress?.status === 'completed'
                    ? 'Orientation completed.'
                    : progress?.status === 'in_progress'
                      ? 'Orientation in progress.'
                      : 'Not started. Assessment is not available yet.'}
                </p>
              )}
            </div>
            <span className="coming-soon-label">Assessment coming soon</span>
          </section>
          <section className="dashboard-doors" aria-labelledby="doors-title">
            <div className="section-heading">
              <p className="eyebrow">Four orientation doors</p>
              <h2 id="doors-title">Choose where to explore</h2>
            </div>
            <div className="dashboard-door-grid">
              {dashboardDoors.map((door) => (
                <article
                  className={`dashboard-door${door.status === 'coming-soon' ? ' is-coming-soon' : ''}`}
                  key={door.name}
                >
                  <p className="eyebrow">
                    {door.status === 'available' ? 'Available · external experience' : 'Future experience'}
                  </p>
                  <h3>{door.name}</h3>
                  <p>{door.description}</p>
                  {door.status === 'available' ? (
                    <a href={door.href} target="_blank" rel="noreferrer">
                      Open experience <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span className="coming-soon-label">Coming soon</span>
                  )}
                </article>
              ))}
            </div>
          </section>
          <p className="privacy-note">
            Gateway authentication does not sign you into these external
            experiences or control their access. Each application is operated
            separately.
          </p>
        </>
      )}
    </section>
  );
}

export function AccountPage() {
  const { session, isLoading: isAuthLoading } = useAuth();
  const [mode, setMode] = useState(readAccountMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hasRecoveryCode] = useState(() =>
    new URLSearchParams(window.location.search).has('code'),
  );
  const [recoveryTimedOut, setRecoveryTimedOut] = useState(false);
  const user = session?.user ?? null;

  useEffect(() => {
    const handlePopState = () => {
      setMode(readAccountMode());
      setFeedback(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (user && (mode === 'login' || mode === 'register')) {
      navigate('dashboard');
    }
  }, [mode, user]);

  useEffect(() => {
    const title = {
      register: 'Become a Citizen',
      login: 'Citizen Login',
      recover: 'Recover Password',
      reset: 'Reset Password',
      callback: 'Confirm Citizen Account',
      dashboard: 'Citizen Dashboard',
    }[mode];
    document.title = `${title} — Synth Nova Universe Gateway`;
  }, [mode]);

  useEffect(() => {
    if (mode !== 'reset' || !hasRecoveryCode || session) {
      return;
    }

    const timeout = window.setTimeout(() => setRecoveryTimedOut(true), 8000);
    return () => window.clearTimeout(timeout);
  }, [hasRecoveryCode, mode, session]);

  function navigate(nextMode: AccountMode) {
    window.history.pushState(null, '', accountUrl(nextMode));
    setMode(nextMode);
    setFeedback(null);
  }

  async function runAuthAction(
    event: FormEvent<HTMLFormElement>,
    action: () => Promise<void>,
  ) {
    event.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);
    try {
      await action();
    } catch (error) {
      setFeedback({
        kind: 'error',
        message: error instanceof Error ? error.message : 'The authentication request failed.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    await runAuthAction(event, async () => {
      if (!supabase) {
        throw new Error(supabaseSetupMessage);
      }
      const form = event.currentTarget;
      const formData = new FormData(form);
      const displayName = String(formData.get('displayName') ?? '').trim();
      const email = String(formData.get('email') ?? '').trim();
      const password = String(formData.get('password') ?? '');
      const confirmation = String(formData.get('confirmPassword') ?? '');
      if (displayName.length === 0 || displayName.length > 80) {
        throw new Error('Display name must contain 1 to 80 characters.');
      }
      if (password !== confirmation) {
        throw new Error('The passwords do not match.');
      }
      if (!approvedPolicyDocuments || formData.get('policyConsent') !== 'on') {
        throw new Error('Consent to the current Terms of Use and Privacy Policy is required.');
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
            terms_version: approvedPolicyDocuments.termsVersion,
            privacy_version: approvedPolicyDocuments.privacyVersion,
          },
          emailRedirectTo: authRedirectUrl('callback'),
        },
      });
      const duplicateAccountCodes = ['email_exists', 'user_already_exists'];
      if (error && duplicateAccountCodes.includes(error.code ?? '')) {
        setFeedback({
          kind: 'success',
          message: 'If this address is eligible, check your inbox for confirmation. Existing Citizens can sign in or recover their password.',
        });
        form.reset();
        return;
      }
      if (error) {
        throw error;
      }
      if (data.user?.identities?.length === 0) {
        setFeedback({
          kind: 'success',
          message: 'If this address is eligible, check your inbox for confirmation. Existing Citizens can sign in or recover their password.',
        });
        form.reset();
        return;
      }
      if (data.session) {
        navigate('dashboard');
        return;
      }
      setFeedback({
        kind: 'success',
        message: 'If this address can be registered, check your inbox for the email confirmation link.',
      });
      form.reset();
    });
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    await runAuthAction(event, async () => {
      if (!supabase) {
        throw new Error(supabaseSetupMessage);
      }
      const formData = new FormData(event.currentTarget);
      const email = String(formData.get('email') ?? '').trim();
      const password = String(formData.get('password') ?? '');
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        throw error;
      }
      if (!data.session) {
        throw new Error('Sign-in did not create a session. Confirm your email and try again.');
      }
      navigate('dashboard');
    });
  }

  async function handleRecovery(event: FormEvent<HTMLFormElement>) {
    await runAuthAction(event, async () => {
      if (!supabase) {
        throw new Error(supabaseSetupMessage);
      }
      const formData = new FormData(event.currentTarget);
      const email = String(formData.get('email') ?? '').trim();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: authRedirectUrl('reset'),
      });
      if (error) {
        throw error;
      }
      setFeedback({
        kind: 'success',
        message: 'If an account matches that address, a password recovery link will arrive by email.',
      });
    });
  }

  async function handlePasswordUpdate(event: FormEvent<HTMLFormElement>) {
    await runAuthAction(event, async () => {
      if (!supabase) {
        throw new Error(supabaseSetupMessage);
      }
      const formData = new FormData(event.currentTarget);
      const password = String(formData.get('newPassword') ?? '');
      const confirmation = String(formData.get('confirmPassword') ?? '');
      if (password !== confirmation) {
        throw new Error('The new passwords do not match.');
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        throw error;
      }
      navigate('dashboard');
      setFeedback({ kind: 'success', message: 'Your password has been updated.' });
    });
  }

  async function handleSignOut() {
    setFeedback(null);
    setIsSubmitting(true);
    try {
      if (!supabase) {
        throw new Error(supabaseSetupMessage);
      }
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
      navigate('login');
      setFeedback({ kind: 'success', message: 'You have signed out.' });
    } catch (error) {
      setFeedback({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Sign-out failed.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const handlers = {
    register: handleRegister,
    login: handleLogin,
    recover: handleRecovery,
    reset: handlePasswordUpdate,
  } as const;

  const isFormMode = mode === 'register' || mode === 'login' || mode === 'recover' || mode === 'reset';
  const registrationIsBlocked = mode === 'register' && !isCitizenRegistrationEnabled;

  return (
    <AccountShell>
      {registrationIsBlocked ? (
        <section className="account-card" aria-labelledby="registration-gate-title">
          <p className="eyebrow">Citizen registration</p>
          <h1 id="registration-gate-title">Registration is not open</h1>
          <p>
            Registration will open only after the approved policy documents,
            database security, and complete authentication flow have been
            verified. No personal information is requested or transmitted here.
          </p>
          <ul className="registration-blockers">
            {registrationBlockers.map((blocker) => <li key={blocker}>{blocker}</li>)}
          </ul>
          <a className="button-link button-link-secondary" href={accountUrl('login')}>
            Citizen Login
          </a>
        </section>
      ) : !isSupabaseConfigured ? (
        <section className="account-card" aria-labelledby="account-title">
          <p className="eyebrow">Secure Citizen access</p>
          <h1 id="account-title">Authentication is not configured</h1>
          <p className="auth-feedback auth-feedback--error" role="status">
            {supabaseSetupMessage}
          </p>
          <p>
            No email, password, or display name is requested, transmitted, or
            stored in this state.
          </p>
          <a href={accountUrl('login')}>Return to sign in</a>
        </section>
      ) : isAuthLoading ? (
        <p className="dashboard-loading" role="status">Checking your secure session…</p>
      ) : mode === 'dashboard' ? (
        user ? (
          <CitizenDashboard
            userId={user.id}
            onSignOut={() => void handleSignOut()}
            feedback={feedback}
            isSubmitting={isSubmitting}
          />
        ) : (
          <section className="account-card" aria-labelledby="dashboard-title">
            <p className="eyebrow">Protected area</p>
            <h1 id="dashboard-title">Sign in required</h1>
            <p>Your Citizen Dashboard is only available to an authenticated Citizen.</p>
            <a className="button-link" href={accountUrl('login')}>Go to Citizen Login</a>
          </section>
        )
      ) : mode === 'callback' ? (
        <section className="account-card" aria-labelledby="callback-title">
          <p className="eyebrow">Email confirmation</p>
          <h1 id="callback-title">
            {user ? 'Your Citizen account is confirmed' : 'Confirmation could not be completed'}
          </h1>
          <p>
            {user
              ? 'Your secure session is active. Continue to your protected dashboard.'
              : 'The confirmation link may have expired or could not be verified. You can sign in or request another registration email.'}
          </p>
          <a className="button-link" href={accountUrl(user ? 'dashboard' : 'login')}>
            {user ? 'Open Citizen Dashboard' : 'Return to sign in'}
          </a>
        </section>
      ) : mode === 'reset' && !user ? (
        <section className="account-card" aria-labelledby="reset-title">
          <p className="eyebrow">Password recovery</p>
          <h1 id="reset-title">Recovery session required</h1>
          <p role={hasRecoveryCode && !recoveryTimedOut ? 'status' : 'alert'}>
            {hasRecoveryCode && !recoveryTimedOut
              ? 'Verifying your recovery link…'
              : 'The recovery link is missing, expired, or invalid. Request a new link to continue.'}
          </p>
          {(!hasRecoveryCode || recoveryTimedOut) && (
            <a className="button-link" href={accountUrl('recover')}>Request a new recovery link</a>
          )}
        </section>
      ) : isFormMode ? (
        <AuthForm
          mode={mode}
          isSubmitting={isSubmitting}
          onSubmit={handlers[mode]}
          feedback={feedback}
          policyDocuments={approvedPolicyDocuments}
        />
      ) : (
        <section className="account-card" aria-labelledby="account-title">
          <p className="eyebrow">Secure Citizen access</p>
          <h1 id="account-title">Citizen Login</h1>
          <p>Your account is not signed in. Continue to Citizen Login to access your dashboard.</p>
          <a className="button-link" href={accountUrl('login')}>Sign in</a>
        </section>
      )}
    </AccountShell>
  );
}
