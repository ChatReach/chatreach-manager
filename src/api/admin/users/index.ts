import { fetchClient } from '@/api/fetchClient';
import { API_ROUTES } from '@/constants/api';
import type {
  AdminUser,
  AdminUsersResponse,
  StartImpersonationResponse,
  UpdateUserPayload,
  UserPersonalData,
} from './types';

export const getUsers = (params?: Record<string, string | number>) =>
  fetchClient<AdminUsersResponse>(API_ROUTES.ADMIN.USERS, { params });

export const getUser = (id: string) =>
  fetchClient<AdminUser>(API_ROUTES.ADMIN.USER(id));

export const getUserPersonalData = (id: string) =>
  fetchClient<UserPersonalData>(API_ROUTES.ADMIN.USER_PERSONAL_DATA(id));

export const updateUser = (id: string, data: UpdateUserPayload) =>
  fetchClient<AdminUser>(API_ROUTES.ADMIN.USER(id), {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

/** Also trashes the workspaces the user is the only member of. */
export const trashUser = (id: string) =>
  fetchClient<AdminUser>(API_ROUTES.ADMIN.USER(id), { method: 'DELETE' });

/** Also restores the workspaces that were trashed along with the user. */
export const restoreUser = (id: string) =>
  fetchClient<AdminUser>(API_ROUTES.ADMIN.USER_RESTORE(id), { method: 'POST' });

export const sendPasswordResetEmail = (id: string) =>
  fetchClient<{ status: string }>(API_ROUTES.ADMIN.USER_SEND_PASSWORD_RESET(id), {
    method: 'POST',
  });

export const startImpersonation = (id: string, reason: string) =>
  fetchClient<StartImpersonationResponse>(API_ROUTES.ADMIN.USER_IMPERSONATE(id), {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });

export const searchUsers = (search: string) =>
  fetchClient<AdminUsersResponse>(API_ROUTES.ADMIN.USERS, {
    params: { search, 'page[size]': 20 },
  });
