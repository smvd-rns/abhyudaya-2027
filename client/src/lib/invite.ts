const INVITE_KEY = 'abhyudaya_invite_ref';

export function captureInviteFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref')?.trim();
    if (ref && /^[A-Za-z0-9_-]{3,32}$/.test(ref)) {
      localStorage.setItem(INVITE_KEY, ref.toUpperCase());
      return ref.toUpperCase();
    }
    return localStorage.getItem(INVITE_KEY);
  } catch {
    return null;
  }
}

export function getSavedInviteCode(): string | null {
  try {
    return localStorage.getItem(INVITE_KEY);
  } catch {
    return null;
  }
}

export function clearSavedInviteCode(): void {
  try {
    localStorage.removeItem(INVITE_KEY);
  } catch {
    // ignore storage failures
  }
}
