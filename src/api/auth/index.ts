import { API_ROUTES } from '@/constants/api';
import { fetchClient } from '@/api/fetchClient';
import { LocalLoginParams } from '@/api/auth/types';

export const getSession = async () => {
  return await fetchClient(API_ROUTES.AUTH.SESSION);
};

/** The API only offers this route in local development. */
export const localLogin = async (params: LocalLoginParams) => {
  return await fetchClient(API_ROUTES.AUTH.LOCAL_LOGIN, {
    method: 'POST',
    body: JSON.stringify(params),
  });
};

export const logout = async () => {
  return await fetchClient(API_ROUTES.AUTH.LOGOUT, {
    method: 'POST',
  });
};
