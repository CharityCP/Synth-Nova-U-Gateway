export type AccountMode =
  | 'register'
  | 'login'
  | 'recover'
  | 'reset'
  | 'callback'
  | 'dashboard';

export function accountUrl(mode: AccountMode): string {
  return `${import.meta.env.BASE_URL}account.html?mode=${mode}`;
}

export function authRedirectUrl(mode: 'callback' | 'reset'): string {
  return new URL(accountUrl(mode), window.location.origin).toString();
}
