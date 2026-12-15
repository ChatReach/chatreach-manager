'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { completeGoogleSignIn } from '@/api/auth/google';
import { getUser } from '@/api/auth/user';
import { ApiError } from '@/api/fetchClient';
import { APP_ROUTES } from '@/constants/routes';
import { STORAGE_KEYS } from '@/constants/storage';
import { isSafeReturnTo } from '@/lib/returnTo';
import { useUser } from '@/providers/UserContext';

interface Props {
  state: string;
  code: string;
}

const GoogleCallback = ({ state, code }: Props) => {
  const router = useRouter();
  const { setUser, loading } = useUser();
  const hasStarted = useRef(false);

  useEffect(() => {
    // The initial user check must finish first, or its signed-out response can overwrite the new session.
    // Google's state is single-use, so the exchange may only run once.
    if (loading || hasStarted.current) return;
    hasStarted.current = true;

    void (async () => {
      const returnTo = sessionStorage.getItem(STORAGE_KEYS.RETURN_TO);
      sessionStorage.removeItem(STORAGE_KEYS.RETURN_TO);

      if (!code) {
        toast.error('Google sign-in was cancelled.');
        router.replace(APP_ROUTES.SIGN_IN);
        return;
      }

      try {
        await completeGoogleSignIn(state, code);
        setUser(await getUser());
        router.replace(isSafeReturnTo(returnTo) ? returnTo : APP_ROUTES.HOME);
      } catch (error) {
        toast.error(error instanceof ApiError ? error.message : 'Sign-in failed. Please try again.');
        router.replace(APP_ROUTES.SIGN_IN);
      }
    })();
  }, [loading, state, code, setUser, router]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <p className="text-muted-foreground text-sm">Signing in…</p>
    </div>
  );
};

export default GoogleCallback;
