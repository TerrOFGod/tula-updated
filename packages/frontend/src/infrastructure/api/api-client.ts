let cachedToken: string | null = null;

export function getAuthToken(): string | null {
  if (cachedToken) return cachedToken;
  const localToken = typeof window !== 'undefined' ? localStorage.getItem('tula_jwt_token') : null;
  if (localToken) {
    cachedToken = localToken;
  }
  return cachedToken;
}

export function setAuthToken(token: string | null) {
  cachedToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('tula_jwt_token', token);
    } else {
      localStorage.removeItem('tula_jwt_token');
    }
  }
}

export async function authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    setAuthToken(null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('unauthorized'));
    }
  }

  return res;
}

export async function runSimTraceAnalysis(
  nodes: any[],
  edges: any[],
  kSteps: number,
  nIterations: number,
  parameters: any[] = [],
  signal?: AbortSignal
) {
  const res = await authenticatedFetch('/api/simulation/simtrace', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({ nodes, edges, kSteps, nIterations, parameters }),
  });
  if (!res.ok) throw new Error('Failed to run simtrace analysis');
  return res.json();
}
