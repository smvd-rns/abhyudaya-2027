import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { EntryPass, User } from '../types';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            options: Record<string, unknown>
          ) => void;
        };
      };
    };
  }
}

export interface GoogleAuthResult {
  alreadyRegistered: boolean;
  user?: User;
  pass?: EntryPass | null;
  verifiedEmailToken?: string;
  email?: string;
  fullName?: string;
}

interface GoogleSignInButtonProps {
  text?: 'continue_with' | 'signin_with' | 'signup_with';
  onResult: (result: GoogleAuthResult) => void;
  onError: (message: string) => void;
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export function GoogleSignInButton({
  text = 'continue_with',
  onResult,
  onError,
}: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);
  const [busy, setBusy] = useState(false);

  onResultRef.current = onResult;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    let cancelled = false;
    let timer: number | undefined;

    const initAndRender = () => {
      if (cancelled || !containerRef.current || !window.google?.accounts?.id) {
        timer = window.setTimeout(initAndRender, 200);
        return;
      }

      containerRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (resp) => {
          if (!resp.credential) {
            onErrorRef.current('Google sign-in was cancelled. Please try again.');
            return;
          }
          setBusy(true);
          try {
            const data = await apiFetch<GoogleAuthResult>('/auth/google', {
              method: 'POST',
              body: JSON.stringify({ credential: resp.credential }),
            });
            onResultRef.current(data);
          } catch (err) {
            onErrorRef.current(
              err instanceof Error ? err.message : 'Google sign-in failed.'
            );
          } finally {
            setBusy(false);
          }
        },
      });

      const width = Math.min(Math.max(containerRef.current.offsetWidth || 320, 240), 400);
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        type: 'standard',
        shape: 'pill',
        text,
        width,
        logo_alignment: 'left',
      });
    };

    initAndRender();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [text]);

  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <div className="space-y-3">
      <div
        className={`flex justify-center min-h-[44px] ${busy ? 'opacity-60 pointer-events-none' : ''}`}
        ref={containerRef}
      />
      <div className="relative flex items-center py-0.5">
        <div className="flex-grow border-t border-slate-200" />
        <span className="shrink-0 mx-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          or use email
        </span>
        <div className="flex-grow border-t border-slate-200" />
      </div>
    </div>
  );
}
