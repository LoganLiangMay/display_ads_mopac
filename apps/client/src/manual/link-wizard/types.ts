export type Publisher = 'GOOGLE' | 'META' | 'LINKEDIN';

export interface AuthorizationUrlRequest {
  publisher: Publisher;
  clientId: string;
  redirectUri: string;
  scope?: string;
  state?: string;
  accessTypeOffline?: boolean;
}

export interface AuthorizationUrlResponse {
  authorizationUrl: string;
}

export interface TokenRequest {
  publisher: Publisher;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  authorizationCode: string;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  scope?: string;
}

export interface AccountInfoRequest {
  publisher: Publisher;
  accessToken: string;
}

export interface CustomerClient {
  client_customer: string;
  manager: boolean;
  level: string;
  descriptive_name: string;
  id: string;
  time_zone: string;
  currency_code: string;
}

export interface AccountInfoResponse {
  accountId: string;
  email?: string;
  name?: string;
  picture?: string;
  additionalInfo?: {
    totalResults?: number;
    allCustomers?: Array<{
      customer_client: CustomerClient;
    }>;
    accessibleCustomerIds?: string[];
  };
}

export interface PublisherInfo {
  id: Publisher;
  name: string;
  icon: string;
  color: string;
}

export const PUBLISHERS: PublisherInfo[] = [
  {
    id: 'GOOGLE',
    name: 'Google',
    icon: 'GOOGLE',
    color: '#4285F4'
  },
  {
    id: 'META',
    name: 'Meta',
    icon: 'META',
    color: '#0084FF'
  },
  {
    id: 'LINKEDIN',
    name: 'LinkedIn',
    icon: 'LINKEDIN',
    color: '#0077B5'
  }
];

