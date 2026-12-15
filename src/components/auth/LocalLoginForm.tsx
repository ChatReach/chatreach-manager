'use client';

import { SubmitHandler, useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { getSession, localLogin } from '@/api/auth';
import { LocalLoginParams } from '@/api/auth/types';
import { getUser } from '@/api/auth/user';
import { ApiError } from '@/api/fetchClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { APP_ROUTES } from '@/constants/routes';
import { isSafeReturnTo } from '@/lib/returnTo';
import { useUser } from '@/providers/UserContext';

interface Props {
  returnTo: string | null;
}

const LocalLoginForm = ({ returnTo }: Props) => {
  const router = useRouter();
  const { setUser } = useUser();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LocalLoginParams>();

  const onSubmit: SubmitHandler<LocalLoginParams> = async (data) => {
    try {
      await getSession();
      await localLogin(data);
      setUser(await getUser());
      router.push(isSafeReturnTo(returnTo) ? returnTo : APP_ROUTES.HOME);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Sign-in failed. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 border-t pt-6">
      <p className="text-muted-foreground text-sm">Test account (local development only)</p>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" required {...register('email')} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" autoComplete="current-password" required {...register('password')} />
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in with test account'}
      </Button>
    </form>
  );
};

export default LocalLoginForm;
