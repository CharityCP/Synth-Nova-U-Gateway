import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AccountPage } from './AccountPage';
import { AuthProvider } from './AuthProvider';

vi.mock('../lib/supabase', () => ({
  supabase: null,
  isSupabaseConfigured: false,
  supabaseSetupMessage: 'Secure Citizen access is not configured.',
}));

vi.mock('./registrationGate', () => ({
  approvedPolicyDocuments: null,
  isCitizenRegistrationEnabled: false,
  registrationBlockers: [
    'Supabase project configuration is missing.',
    'Finalized Terms and Privacy documents are not approved.',
    'Database security has not been verified.',
    'Public registration is explicitly disabled.',
  ],
}));

describe('unconfigured Citizen access', () => {
  it('keeps registration and credential fields unavailable and reports the release blockers', () => {
    window.history.replaceState(
      null,
      '',
      '/Synth-Nova-U-Gateway/account.html?mode=register',
    );
    render(
      <AuthProvider>
        <AccountPage />
      </AuthProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Registration is not open' })).toBeTruthy();
    expect(screen.getByText(/Finalized Terms and Privacy documents are not approved/)).toBeTruthy();
    expect(screen.getByText(/Public registration is explicitly disabled/)).toBeTruthy();
    expect(screen.queryByLabelText('Display name')).toBeNull();
    expect(screen.queryByLabelText('Email address')).toBeNull();
    expect(screen.queryByLabelText('Password')).toBeNull();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });
});
