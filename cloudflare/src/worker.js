const DEFAULT_BACKEND_ORIGIN = 'https://backend-production-4e588108.up.railway.app';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/') || url.pathname === '/api' || url.pathname.startsWith('/uploads/')) {
      const backendOrigin = env.BACKEND_ORIGIN || DEFAULT_BACKEND_ORIGIN;
      const targetUrl = `${backendOrigin}${url.pathname}${url.search}`;

      const headers = new Headers(request.headers);
      headers.delete('host');
      headers.set('x-forwarded-host', url.host);
      headers.set('x-forwarded-proto', url.protocol.replace(':', ''));

      const upstreamReq = new Request(targetUrl, {
        method: request.method,
        headers,
        body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
        redirect: 'manual',
      });

      return fetch(upstreamReq);
    }

    return env.ASSETS.fetch(request);
  },
};
