export const APP_ROUTES = {
  HOME: '/',
  SIGN_IN: '/sign-in',
  USERS: '/users',
  USER: (id: string) => `/users/${id}`,
  WORKSPACES: '/workspaces',
  WORKSPACES_CREATE: '/workspaces/create',
  SUBSCRIPTIONS: '/subscriptions',
  SUBSCRIPTIONS_PLAN_NEW: '/subscriptions/plans/new',
  SUBSCRIPTIONS_PLAN_EDIT: (id: string) => `/subscriptions/plans/${id}/edit`,
  FEED_WATCHERS: '/feed-watchers',
  EMAIL_TEMPLATES: '/email-templates',
  EMAIL_TEMPLATE: (slug: string) => `/email-templates/${slug}`,
  PROFILE: '/profile',
};

export const AUTH_ROUTES = [APP_ROUTES.SIGN_IN];
