/**
 * SuperTokens server-side init.
 * Import this file in every API route that uses SuperTokens.
 * Node module caching guarantees init() runs only once per process.
 */

import supertokens from 'supertokens-node';
import EmailPassword from 'supertokens-node/recipe/emailpassword';
import Session from 'supertokens-node/recipe/session';
import UserMetadata from 'supertokens-node/recipe/usermetadata';

if (!process.env.SUPERTOKENS_CONNECTION_URI) {
  console.warn('[SuperTokens] SUPERTOKENS_CONNECTION_URI is not set — auth is disabled');
} else {

supertokens.init({
  framework: 'custom',
  supertokens: {
    connectionURI: process.env.SUPERTOKENS_CONNECTION_URI,
    apiKey:        process.env.SUPERTOKENS_API_KEY,
  },
  appInfo: {
    appName:        'ScoopDesk',
    apiDomain:      process.env.NEXT_PUBLIC_APP_URL,
    websiteDomain:  process.env.NEXT_PUBLIC_APP_URL,
    apiBasePath:    '/api/auth',
    websiteBasePath: '/auth',
  },
  recipeList: [
    EmailPassword.init({
      // Block all direct HTTP signups — only /api/invite/accept can create users
      override: {
        apis: (original) => ({
          ...original,
          signUpPOST: undefined, // removes the public signup endpoint
        }),
      },
      // Password reset emails via our Nodemailer transport
      emailDelivery: {
        override: (original) => ({
          ...original,
          sendEmail: async (input) => {
            const { sendPasswordResetEmail } = await import('../mailer.js');
            await sendPasswordResetEmail({ to: input.user.email, resetUrl: input.passwordResetLink });
          },
        }),
      },
    }),
    Session.init({ getTokenTransferMethod: () => 'cookie' }),
    UserMetadata.init(),
  ],
});

} // end if SUPERTOKENS_CONNECTION_URI
