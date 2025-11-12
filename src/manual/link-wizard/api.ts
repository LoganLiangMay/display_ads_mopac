import { AuthorizationUrlRequest, AuthorizationUrlResponse, TokenRequest, TokenResponse, AccountInfoRequest, AccountInfoResponse } from './types';

const API_BASE_URL = 'http://ec2-54-226-128-157.compute-1.amazonaws.com:8089';
// const API_BASE_URL = 'http://localhost:8089';

// Enable debug mode (set to false in production)
const DEBUG = true;

function debugLog(...args: any[]) {
  if (DEBUG) {
    console.log('[API DEBUG]', ...args);
  }
}

function debugError(...args: any[]) {
  if (DEBUG) {
    console.error('[API ERROR]', ...args);
  }
}

export async function getAuthorizationUrl(
  request: AuthorizationUrlRequest
): Promise<AuthorizationUrlResponse> {
  debugLog('getAuthorizationUrl called with:', request);
  
  // Ensure request body is valid
  if (!request || !request.publisher || !request.clientId || !request.redirectUri) {
    debugError('Validation failed:', { request, publisher: request?.publisher, clientId: request?.clientId, redirectUri: request?.redirectUri });
    throw new Error('Invalid request: publisher, clientId, and redirectUri are required');
  }

  const requestBody = JSON.stringify(request);
  debugLog('Request body:', requestBody);
  debugLog('Making POST request to:', `${API_BASE_URL}/api/v1/oauth/authorize-url`);
  
  // Use debugger statement - will pause execution if DevTools is open
  if (DEBUG) {
    debugger; // Breakpoint here - open DevTools to pause
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/oauth/authorize-url`, {
      method: 'POST',
      headers: {
        'Accept': '*/*',
        'Content-Type': 'application/json',
      },
      body: requestBody,
    });

    debugLog('Response status:', response.status, response.statusText);
    debugLog('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
        debugError('Error response:', errorData);
      } catch {
        const text = await response.text();
        debugError('Error response (not JSON):', text);
        errorData = { message: `HTTP error! status: ${response.status}` };
      }
      throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    debugLog('Success response:', data);
    return data;
  } catch (error: any) {
    debugError('Fetch error:', error);
    debugError('Error type:', error.constructor.name);
    debugError('Error message:', error.message);
    
    // Check for CORS errors
    if (error instanceof TypeError) {
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.message === 'Failed to fetch') {
        throw new Error(
          `CORS Error: Unable to connect to ${API_BASE_URL}. ` +
          `This is likely a CORS (Cross-Origin Resource Sharing) issue. ` +
          `The backend server needs to allow requests from frontend server. ` +
          `Check the backend CORS configuration.`
        );
      }
      if (error.message.includes('fetch')) {
        throw new Error(`Network error: Unable to connect to ${API_BASE_URL}. Is the server running?`);
      }
    }
    throw error;
  }
}

export async function exchangeCodeForTokens(
  request: TokenRequest
): Promise<TokenResponse> {
  debugLog('exchangeCodeForTokens called with:', { ...request, clientSecret: '***' }); // Hide secret in logs
  
  // Ensure request body is valid
  if (!request || !request.publisher || !request.clientId || !request.clientSecret || !request.redirectUri || !request.authorizationCode) {
    debugError('Validation failed:', { 
      publisher: request?.publisher, 
      clientId: request?.clientId, 
      hasClientSecret: !!request?.clientSecret,
      redirectUri: request?.redirectUri,
      hasAuthorizationCode: !!request?.authorizationCode
    });
    throw new Error('Invalid request: publisher, clientId, clientSecret, redirectUri, and authorizationCode are required');
  }

  const requestBody = JSON.stringify(request);
  debugLog('Making POST request to:', `${API_BASE_URL}/api/v1/oauth/token`);
  
  if (DEBUG) {
    debugger; // Breakpoint here
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/oauth/token`, {
      method: 'POST',
      headers: {
        'Accept': '*/*',
        'Content-Type': 'application/json',
      },
      body: requestBody,
    });

    debugLog('Response status:', response.status, response.statusText);

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
        debugError('Error response:', errorData);
      } catch {
        const text = await response.text();
        debugError('Error response (not JSON):', text);
        errorData = { message: `HTTP error! status: ${response.status}` };
      }
      throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    debugLog('Success response:', { ...data, accessToken: data.accessToken ? '***' : undefined, refreshToken: data.refreshToken ? '***' : undefined });
    return data;
  } catch (error: any) {
    debugError('Fetch error:', error);
    debugError('Error type:', error.constructor.name);
    debugError('Error message:', error.message);
    
    // Check for CORS errors
    if (error instanceof TypeError) {
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.message === 'Failed to fetch') {
        throw new Error(
          `CORS Error: Unable to connect to ${API_BASE_URL}. ` +
          `This is likely a CORS (Cross-Origin Resource Sharing) issue. ` +
          `The backend server needs to allow requests from http://localhost:3000. ` +
          `Check the backend CORS configuration.`
        );
      }
      if (error.message.includes('fetch')) {
        throw new Error(`Network error: Unable to connect to ${API_BASE_URL}. Is the server running?`);
      }
    }
    throw error;
  }
}


export async function getAccountInfo(
  request: AccountInfoRequest
): Promise<AccountInfoResponse> {
  debugLog('getAccountInfo called with:', { ...request, accessToken: '***' });
  
  // Ensure request body is valid
  if (!request || !request.publisher || !request.accessToken) {
    debugError('Validation failed:', { 
      publisher: request?.publisher, 
      hasAccessToken: !!request?.accessToken
    });
    throw new Error('Invalid request: publisher and accessToken are required');
  }

  const requestBody = JSON.stringify(request);
  debugLog('Making POST request to:', `${API_BASE_URL}/api/v1/oauth/account-info`);
  
  if (DEBUG) {
    debugger; // Breakpoint here
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/oauth/account-info`, {
      method: 'POST',
      headers: {
        'Accept': '*/*',
        'Content-Type': 'application/json',
      },
      body: requestBody,
    });

    debugLog('Response status:', response.status, response.statusText);

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
        debugError('Error response:', errorData);
      } catch {
        const text = await response.text();
        debugError('Error response (not JSON):', text);
        errorData = { message: `HTTP error! status: ${response.status}` };
      }
      throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    debugLog('Success response:', data);
    return data;
  } catch (error: any) {
    debugError('Fetch error:', error);
    debugError('Error type:', error.constructor.name);
    debugError('Error message:', error.message);
    
    // Check for CORS errors
    if (error instanceof TypeError) {
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.message === 'Failed to fetch') {
        throw new Error(
          `CORS Error: Unable to connect to ${API_BASE_URL}. ` +
          `This is likely a CORS (Cross-Origin Resource Sharing) issue. ` +
          `The backend server needs to allow requests from http://localhost:3000. ` +
          `Check the backend CORS configuration.`
        );
      }
      if (error.message.includes('fetch')) {
        throw new Error(`Network error: Unable to connect to ${API_BASE_URL}. Is the server running?`);
      }
    }
    throw error;
  }
}
