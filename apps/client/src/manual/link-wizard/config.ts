export interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scope: string;
}

export const oauthConfig: OAuthConfig = {
  clientId: '200806467078-dpsaeli4bikdgf5sn1n1ebtbrtt4ageb.apps.googleusercontent.com',
  clientSecret: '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',
  redirectUri: 'https://www.marinsoftware.com/',
  scope: 'https://www.googleapis.com/auth/adwords'
};

