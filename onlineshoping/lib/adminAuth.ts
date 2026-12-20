'use client';

// Default Admin Email list (can be extended via env variable NEXT_PUBLIC_ADMIN_EMAILS)
const DEFAULT_ADMIN_EMAILS = [
  'admin@store.com',
  'admin@onlineshoping.com',
  'akash@store.com',
];

// Default fallback Admin Passkey
export const DEFAULT_ADMIN_PASSKEY = process.env.NEXT_PUBLIC_ADMIN_PASSKEY || 'admin123';

/**
 * Retrieves current active Admin Passkey (checks localStorage first, then env variable/default)
 */
export function getActiveAdminPasskey(): string {
  if (typeof window !== 'undefined') {
    const customKey = localStorage.getItem('custom_admin_passkey');
    if (customKey && customKey.trim().length > 0) {
      return customKey.trim();
    }
  }
  return DEFAULT_ADMIN_PASSKEY;
}

/**
 * Updates the Admin Passkey in browser local storage.
 */
export function updateAdminPasskey(newPasskey: string): boolean {
  if (typeof window === 'undefined') return false;
  if (!newPasskey || newPasskey.trim().length === 0) return false;
  
  localStorage.setItem('custom_admin_passkey', newPasskey.trim());
  return true;
}

/**
 * Validates entered passkey against current active Admin Passkey.
 */
export function verifyAdminPasskey(inputPasskey: string): boolean {
  const currentKey = getActiveAdminPasskey();
  return inputPasskey.trim() === currentKey;
}

/**
 * Checks if a given email belongs to an authorized administrator.
 */
export function checkIsAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  
  const envAdminEmails = process.env.NEXT_PUBLIC_ADMIN_EMAILS
    ? process.env.NEXT_PUBLIC_ADMIN_EMAILS.split(',').map((e) => e.trim().toLowerCase())
    : [];

  const allAdmins = [...DEFAULT_ADMIN_EMAILS, ...envAdminEmails].map((e) => e.toLowerCase());
  return allAdmins.includes(email.toLowerCase());
}

/**
 * Verifies if admin session is active in browser storage.
 */
export function getAdminSessionStatus(userEmail?: string | null): boolean {
  if (typeof window === 'undefined') return false;

  // 1. If signed in with an admin email via Firebase
  if (userEmail && checkIsAdminEmail(userEmail)) {
    return true;
  }

  // 2. Check session storage for passcode auth
  const isAuth = sessionStorage.getItem('is_admin_authenticated');
  return isAuth === 'true';
}

/**
 * Sets admin session active state.
 */
export function setAdminSessionStatus(active: boolean): void {
  if (typeof window === 'undefined') return;
  if (active) {
    sessionStorage.setItem('is_admin_authenticated', 'true');
  } else {
    sessionStorage.removeItem('is_admin_authenticated');
  }
}
