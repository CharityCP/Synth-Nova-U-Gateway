import { describe, expect, it } from 'vitest';
import { isPublicSupabaseKey, isSecretSupabaseKey } from './publicSupabaseKey';

function jwtForRole(role: string): string {
  const payload = btoa(JSON.stringify({ role }))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `header.${payload}.signature`;
}

describe('Supabase browser key validation', () => {
  it('accepts public anon and publishable keys only', () => {
    expect(isPublicSupabaseKey(jwtForRole('anon'))).toBe(true);
    expect(isPublicSupabaseKey('sb_publishable_project-key')).toBe(true);
    expect(isPublicSupabaseKey(jwtForRole('service_role'))).toBe(false);
    expect(isPublicSupabaseKey('sb_secret_project-key')).toBe(false);
  });

  it('recognizes secret keys for Vite build-time rejection', () => {
    expect(isSecretSupabaseKey(jwtForRole('service_role'))).toBe(true);
    expect(isSecretSupabaseKey('sb_secret_project-key')).toBe(true);
    expect(isSecretSupabaseKey(jwtForRole('anon'))).toBe(false);
  });
});
