import { API_ROUTES } from '@/constants/api';
import { fetchClient } from '@/api/fetchClient';
import { GoogleRedirect } from '@/api/auth/types';

export const getGoogleRedirect = async () => {
  return await fetchClient<GoogleRedirect>(API_ROUTES.AUTH.GOOGLE_REDIRECT);
};

export const completeGoogleSignIn = async (state: string, code: string) => {
  return await fetchClient(API_ROUTES.AUTH.GOOGLE_CALLBACK, {
    params: { state, code },
  });
};
