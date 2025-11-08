/**
 * Google OAuth Authentication Service
 * Handles OAuth flow using expo-auth-session
 */

import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { GOOGLE_OAUTH, GOOGLE_API } from '@/constants/config';

// Required for web-based authentication
WebBrowser.maybeCompleteAuthSession();

/**
 * Get platform-specific client ID
 */
function getClientId(): string {
  if (Platform.OS === 'ios') {
    return GOOGLE_OAUTH.IOS_CLIENT_ID;
  } else if (Platform.OS === 'android') {
    return GOOGLE_OAUTH.ANDROID_CLIENT_ID;
  } else {
    return GOOGLE_OAUTH.WEB_CLIENT_ID;
  }
}

/**
 * Login with Google OAuth
 * Implements PKCE flow for security
 */
export async function loginWithGoogle(): Promise<{ accessToken: string; userEmail: string }> {
  try {
    // Create redirect URI
    const redirectUri = AuthSession.makeRedirectUri({
      scheme: 'scantosheet',
    });

    console.log('Redirect URI:', redirectUri);

    // Create authorization request with PKCE
    const request = new AuthSession.AuthRequest({
      clientId: getClientId(),
      scopes: GOOGLE_OAUTH.SCOPES,
      redirectUri,
      usePKCE: true,
      responseType: AuthSession.ResponseType.Token,
    });

    // Perform authorization
    const result = await request.promptAsync({
      authorizationEndpoint: GOOGLE_API.OAUTH_URL,
    });

    console.log('Auth result:', result.type);

    if (result.type === 'success') {
      const { access_token } = result.params;

      if (!access_token) {
        throw new Error('No access token received');
      }

      // Fetch user info
      const userEmail = await fetchUserEmail(access_token);

      return {
        accessToken: access_token,
        userEmail,
      };
    } else if (result.type === 'error') {
      throw new Error(result.params.error_description || 'Authentication failed');
    } else if (result.type === 'cancel') {
      throw new Error('Authentication cancelled by user');
    } else {
      throw new Error('Authentication failed');
    }
  } catch (error) {
    console.error('Login error:', error);
    if (error instanceof Error) {
      throw new Error(`Login failed: ${error.message}`);
    }
    throw new Error('Login failed: Unknown error');
  }
}

/**
 * Fetch user email from Google
 */
async function fetchUserEmail(accessToken: string): Promise<string> {
  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user info');
    }

    const data = await response.json();
    return data.email || 'unknown@email.com';
  } catch (error) {
    console.error('Failed to fetch user email:', error);
    return 'unknown@email.com';
  }
}

/**
 * Validate access token
 */
export async function validateToken(accessToken: string): Promise<boolean> {
  try {
    const response = await fetch(
      `https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${accessToken}`
    );

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    
    // Check if token is expired
    if (data.expires_in && data.expires_in <= 0) {
      return false;
    }

    return true;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
}

/**
 * Logout - revoke access token
 */
export async function logout(accessToken: string): Promise<void> {
  try {
    const response = await fetch(
      `https://accounts.google.com/o/oauth2/revoke?token=${accessToken}`,
      {
        method: 'POST',
      }
    );

    if (!response.ok) {
      console.warn('Token revocation failed, but continuing with logout');
    }
  } catch (error) {
    console.error('Logout error:', error);
    // Don't throw - we still want to clear local auth even if revocation fails
  }
}
