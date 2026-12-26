function jwtRole(value: string): string | null {
  const parts = value.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = payload.padEnd(
      payload.length + ((4 - (payload.length % 4)) % 4),
      '=',
    );
    const claims: unknown = JSON.parse(atob(paddedPayload));

    return typeof claims === 'object' && claims !== null && 'role' in claims
      ? String(claims.role)
      : null;
  } catch {
    return null;
  }
}

export function isPublicSupabaseKey(value: string | undefined): value is string {
  if (!value || /^(your-|replace-|placeholder)/i.test(value)) {
    return false;
  }
  return value.startsWith('sb_publishable_') || jwtRole(value) === 'anon';
}

export function isSecretSupabaseKey(value: string | undefined): boolean {
  return Boolean(
    value &&
      (value.startsWith('sb_secret_') || jwtRole(value) === 'service_role'),
  );
}
