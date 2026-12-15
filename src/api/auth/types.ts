export interface GoogleRedirect {
  redirect_url: string;
}

export interface LocalLoginParams {
  email: string;
  password: string;
}

export interface UpdateUserBody {
  firstname?: string;
  lastname?: string;
}

export interface User {
  id: string;
  firstname: string;
  lastname: string;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
  profile_photo_url: string;
  is_admin: boolean;
  email_verified: boolean;
}
