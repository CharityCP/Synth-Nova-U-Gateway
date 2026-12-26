import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountPage } from './AccountPage';
import { AuthProvider } from './AuthProvider';

const mocks = vi.hoisted(() => {
  type TestSession = {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    expires_at: number;
    token_type: string;
    user: { id: string; email: string };
  };

  const events: {
    session: TestSession | null;
    listener: ((event: string, session: TestSession | null) => void) | null;
  } = { session: null, listener: null };

  const records = {
    profile: {
      user_id: 'citizen-1',
      citizen_identifier: 'SN-A1B2C3D4E5',
      display_name: 'Nova Citizen',
      registered_at: '2026-01-01T00:00:00.000Z',
      level: 0,
      clearance: 0,
      roles: ['citizen'],
    },
    progress: {
      user_id: 'citizen-1',
      status: 'not_started',
      assessment_version: null,
      started_at: null,
      completed_at: null,
    },
  };

  const auth = {
    onAuthStateChange: vi.fn(
      (listener: (event: string, session: TestSession | null) => void) => {
        events.listener = listener;
        listener('INITIAL_SESSION', events.session);
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    ),
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
  };

  const client = {
    auth,
    from: vi.fn((table: string) => ({
      select: vi.fn(() => ({
        maybeSingle: vi.fn(async () => ({
          data: table === 'citizen_profiles' ? records.profile : records.progress,
          error: null,
        })),
      })),
    })),
  };

  return {
    auth,
    client,
    events,
    records,
    notify(event: string, session: TestSession | null) {
      events.listener?.(event, session);
    },
  };
});

vi.mock('../lib/supabase', () => ({
  supabase: mocks.client,
  isSupabaseConfigured: true,
  supabaseSetupMessage: 'Supabase is not configured.',
}));

vi.mock('./registrationGate', () => ({
  approvedPolicyDocuments: {
    termsUrl: 'https://example.test/terms',
    termsVersion: 'terms-v1',
    privacyUrl: 'https://example.test/privacy',
    privacyVersion: 'privacy-v1',
  },
  isCitizenRegistrationEnabled: true,
  registrationBlockers: [],
}));

function renderAccountPage() {
  return render(
    <AuthProvider>
      <AccountPage />
    </AuthProvider>,
  );
}

function setAccountMode(mode: string) {
  window.history.replaceState(
    null,
    '',
    `/Synth-Nova-U-Gateway/account.html?mode=${mode}`,
  );
}

function makeSession() {
  return {
    access_token: 'test-access-token',
    refresh_token: 'test-refresh-token',
    expires_in: 3600,
    expires_at: 1_900_000_000,
    token_type: 'bearer',
    user: { id: 'citizen-1', email: 'citizen@example.test' },
  };
}

describe('Citizen account flows', () => {
  beforeEach(() => {
    vi.stubEnv('BASE_URL', '/Synth-Nova-U-Gateway/');
    mocks.events.session = null;
    mocks.events.listener = null;
    mocks.auth.signUp.mockReset();
    mocks.auth.signInWithPassword.mockReset();
    mocks.auth.signOut.mockReset();
    mocks.auth.resetPasswordForEmail.mockReset();
    mocks.auth.updateUser.mockReset();
    mocks.client.from.mockClear();
    setAccountMode('register');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('submits only the registration fields, policy consent, and base-path confirmation redirect', async () => {
    const user = userEvent.setup();
    mocks.auth.signUp.mockResolvedValue({
      data: { session: null, user: { identities: [{ id: 'identity-1' }] } },
      error: null,
    });
    renderAccountPage();

    await user.type(screen.getByLabelText('Display name'), 'Nova Citizen');
    await user.type(screen.getByLabelText('Email address'), 'citizen@example.test');
    await user.type(screen.getByLabelText('Password'), 'strong-passphrase-1');
    await user.type(screen.getByLabelText('Confirm password'), 'strong-passphrase-1');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Create Citizen account' }));

    await screen.findByRole('status');
    expect(mocks.auth.signUp).toHaveBeenCalledWith({
      email: 'citizen@example.test',
      password: 'strong-passphrase-1',
      options: {
        data: {
          display_name: 'Nova Citizen',
          terms_version: 'terms-v1',
          privacy_version: 'privacy-v1',
        },
        emailRedirectTo: expect.stringContaining(
          '/Synth-Nova-U-Gateway/account.html?mode=callback',
        ),
      },
    });
    expect(screen.getByRole('status').textContent).toContain('check your inbox');
    expect(screen.queryByLabelText(/faction/i)).toBeNull();
    expect(screen.getByRole('link', { name: 'Already a Citizen? Sign in.' })).toBeTruthy();
  });

  it('blocks mismatched password confirmation before sending registration', async () => {
    const user = userEvent.setup();
    renderAccountPage();

    await user.type(screen.getByLabelText('Display name'), 'Nova Citizen');
    await user.type(screen.getByLabelText('Email address'), 'citizen@example.test');
    await user.type(screen.getByLabelText('Password'), 'strong-passphrase-1');
    await user.type(screen.getByLabelText('Confirm password'), 'different-passphrase');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Create Citizen account' }));

    expect((await screen.findByRole('alert')).textContent).toContain('passwords do not match');
    expect(mocks.auth.signUp).not.toHaveBeenCalled();
  });

  it('handles duplicate registration without disclosing whether an address exists', async () => {
    const user = userEvent.setup();
    mocks.auth.signUp.mockResolvedValue({
      data: { session: null, user: { identities: [] } },
      error: null,
    });
    renderAccountPage();

    await user.type(screen.getByLabelText('Display name'), 'Nova Citizen');
    await user.type(screen.getByLabelText('Email address'), 'citizen@example.test');
    await user.type(screen.getByLabelText('Password'), 'strong-passphrase-1');
    await user.type(screen.getByLabelText('Confirm password'), 'strong-passphrase-1');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Create Citizen account' }));

    expect((await screen.findByRole('status')).textContent).toContain(
      'Existing Citizens can sign in or recover their password.',
    );
  });

  it('sends password recovery to the repository-base reset route', async () => {
    const user = userEvent.setup();
    setAccountMode('recover');
    mocks.auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    renderAccountPage();

    await user.type(screen.getByLabelText('Email address'), 'citizen@example.test');
    await user.click(screen.getByRole('button', { name: 'Send recovery link' }));

    expect(mocks.auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'citizen@example.test',
      {
        redirectTo: expect.stringContaining(
          '/Synth-Nova-U-Gateway/account.html?mode=reset',
        ),
      },
    );
    expect((await screen.findByRole('status')).textContent).toContain('If an account matches');
  });

  it('shows an authenticated Level 0 dashboard and signs the citizen out', async () => {
    const user = userEvent.setup();
    setAccountMode('login');
    const session = makeSession();
    mocks.auth.signInWithPassword.mockImplementation(async () => {
      mocks.notify('SIGNED_IN', session);
      return { data: { session, user: session.user }, error: null };
    });
    mocks.auth.signOut.mockImplementation(async () => {
      mocks.notify('SIGNED_OUT', null);
      return { error: null };
    });
    renderAccountPage();

    await user.type(screen.getByLabelText('Email address'), 'citizen@example.test');
    await user.type(screen.getByLabelText('Password'), 'strong-passphrase-1');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Citizen Dashboard' })).toBeTruthy();
    expect(await screen.findByText('Level 0')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Pivotal Event Simulator' })).toBeTruthy();
    expect(screen.getByText(/does not sign you into these external experiences/i)).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Citizen Login' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('signed out');
  });

  it('requires a recovery session before updating a password', async () => {
    setAccountMode('reset');
    renderAccountPage();
    expect(screen.getByRole('heading', { name: 'Recovery session required' })).toBeTruthy();
    expect(screen.queryByLabelText('New password')).toBeNull();
    expect(mocks.auth.updateUser).not.toHaveBeenCalled();
  });
});
