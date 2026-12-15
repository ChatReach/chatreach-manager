'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

import { getSession } from '@/api/auth';
import { getGoogleRedirect } from '@/api/auth/google';
import { ApiError } from '@/api/fetchClient';
import GoogleIcon from '@/assets/icons/GoogleIcon';
import LocalLoginForm from '@/components/auth/LocalLoginForm';
import { Button } from '@/components/ui/button';
import { STORAGE_KEYS } from '@/constants/storage';
import { isSafeReturnTo } from '@/lib/returnTo';

const LoginForm = () => {
  const returnTo = useSearchParams().get('returnTo');
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsRedirecting(true);

    try {
      await getSession();
      const { redirect_url } = await getGoogleRedirect();

      if (isSafeReturnTo(returnTo)) {
        sessionStorage.setItem(STORAGE_KEYS.RETURN_TO, returnTo);
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.RETURN_TO);
      }

      window.location.assign(redirect_url);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Sign-in failed. Please try again.');
      setIsRedirecting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground text-sm">Sign in with your ChatReach Google account.</p>
      </div>

      <Button type="button" variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isRedirecting}>
        <GoogleIcon />
        {isRedirecting ? 'Redirecting…' : 'Sign in with Google'}
      </Button>

      {process.env.NODE_ENV === 'development' && <LocalLoginForm returnTo={returnTo} />}
    </div>
  );
};

export default LoginForm;
