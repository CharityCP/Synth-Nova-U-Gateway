import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { accountUrl, authRedirectUrl } from './authUrls';

describe('account URLs', () => {
  beforeEach(() => {
    vi.stubEnv('BASE_URL', '/Synth-Nova-U-Gateway/');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('keeps the dashboard route under the configured GitHub Pages base', () => {
    expect(accountUrl('dashboard')).toBe(
      '/Synth-Nova-U-Gateway/account.html?mode=dashboard',
    );
  });

  it('uses the base-path reset route for password recovery', () => {
    const redirect = new URL(authRedirectUrl('reset'));
    expect(redirect.pathname).toBe('/Synth-Nova-U-Gateway/account.html');
    expect(redirect.searchParams.get('mode')).toBe('reset');
  });
});
