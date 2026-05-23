'use client';

import SuperTokens from 'supertokens-web-js';
import EmailPassword from 'supertokens-web-js/recipe/emailpassword';
import Session from 'supertokens-web-js/recipe/session';

let initialized = false;

/** Call once before any SuperTokens web SDK function. Safe to call multiple times. */
export function initSuperTokensClient() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  SuperTokens.init({
    appInfo: {
      appName:        'ScoopDesk',
      apiDomain:      process.env.NEXT_PUBLIC_APP_URL,
      websiteDomain:  process.env.NEXT_PUBLIC_APP_URL,
      apiBasePath:    '/api/auth',
      websiteBasePath: '/auth',
    },
    recipeList: [EmailPassword.init(), Session.init({ tokenTransferMethod: 'cookie' })],
  });
}
