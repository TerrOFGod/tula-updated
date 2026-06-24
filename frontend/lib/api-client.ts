let cachedToken: string | null = null;

/**
 * Retrieves the cached JWT token, or logs in as guest to fetch a new token
 * and stores it in localStorage.
 */
async function getAuthToken(): Promise<string> {
  if (cachedToken) return cachedToken;

  const localToken = typeof window !== 'undefined' ? localStorage.getItem('tula_jwt_token') : null;
  if (localToken) {
    cachedToken = localToken;
    return localToken;
  }

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'guest' }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.access_token) {
        cachedToken = data.access_token;
        if (typeof window !== 'undefined') {
          localStorage.setItem('tula_jwt_token', data.access_token);
        }
        return data.access_token;
      }
    }
  } catch (err) {
    console.error('Authentication token exchange failed:', err);
  }

  return '';
}

/**
 * Performs a fetch request, automatically obtaining and attaching the JWT bearer token.
 */
export async function authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = await getAuthToken();
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return fetch(url, { ...options, headers });
}
