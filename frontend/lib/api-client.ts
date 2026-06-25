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

export async function authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  let token = await getAuthToken();
  let headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  let res = await fetch(url, { ...options, headers });

  // If token is invalid or expired (401), clear the cache and local token and login again
  if (res.status === 401) {
    cachedToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('tula_jwt_token');
    }
    token = await getAuthToken();
    headers = new Headers(options.headers || {});
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    res = await fetch(url, { ...options, headers });
  }

  return res;
}
