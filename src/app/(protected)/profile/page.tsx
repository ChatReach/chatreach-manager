'use client';

import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { getUser, updateUser } from '@/api/auth/user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUser } from '@/providers/UserContext';

type AccountInputs = {
  firstName: string;
  lastName: string;
};

const ProfilePage = () => {
  const { user, setUser } = useUser();

  const {
    formState: { errors: accountErrors, isSubmitting: isSavingAccount },
    handleSubmit: handleAccountSubmit,
    register: registerAccount,
    reset: resetAccount,
  } = useForm<AccountInputs>();

  useEffect(() => {
    if (!user) return;

    resetAccount({
      firstName: user.firstname || '',
      lastName: user.lastname || '',
    });
  }, [user, resetAccount]);

  const refreshUser = async () => {
    const nextUser = await getUser();
    setUser(nextUser);
  };

  const onAccountSubmit: SubmitHandler<AccountInputs> = async (data) => {
    try {
      await updateUser({
        ...(data.firstName !== user?.firstname && { firstname: data.firstName }),
        ...(data.lastName !== user?.lastname && { lastname: data.lastName }),
      });

      await refreshUser();

      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error((error as Error)?.message || 'Failed to update profile.');
    }
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-muted-foreground text-sm">Manage your account details.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleAccountSubmit(onAccountSubmit)}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="firstName">First name</Label>
              <Input
                id="firstName"
                placeholder="Enter a first name"
                {...registerAccount('firstName', { required: 'First name is required' })}
              />
              {accountErrors.firstName && (
                <p className="text-destructive text-sm">{accountErrors.firstName.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="lastName">Last name</Label>
              <Input
                id="lastName"
                placeholder="Enter a last name"
                {...registerAccount('lastName', { required: 'Last name is required' })}
              />
              {accountErrors.lastName && (
                <p className="text-destructive text-sm">{accountErrors.lastName.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" value={user?.email ?? ''} readOnly disabled />
              <p className="text-muted-foreground text-xs">You sign in with this Google account.</p>
            </div>

            <div>
              <Button type="submit" disabled={isSavingAccount}>
                {isSavingAccount ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfilePage;
