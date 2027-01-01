import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { API_BASE } from '../lib/api';

const VISITOR_ID_KEY = 'abh_visitor_id_v1';

function getOrCreateVisitorId(): string {
  try {
    let existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing && existing.length >= 6) return existing;
    const random =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    existing = `v_${random}`;
    localStorage.setItem(VISITOR_ID_KEY, existing);
    return existing;
  } catch {
    return `v_anon_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function VisitorTracker() {
  const location = useLocation();
  const lastTrackedRef = useRef<{ path: string; ts: number }>({ path: '', ts: 0 });

  useEffect(() => {
    const path = location.pathname || '/';
    const now = Date.now();
    // Deduplicate React StrictMode double-effects & instant re-renders
    if (lastTrackedRef.current.path === path && now - lastTrackedRef.current.ts < 1200) {
      return;
    }
    lastTrackedRef.current = { path, ts: now };

    const visitorId = getOrCreateVisitorId();
    const timer = window.setTimeout(() => {
      const payload = JSON.stringify({
        visitorId,
        pagePath: path,
        pageTitle: document.title || '',
        referrer: document.referrer || '',
      });
      fetch(`${API_BASE}/analytics/track`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {
        // Silent fail — never interrupt user navigation
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return null;
}
