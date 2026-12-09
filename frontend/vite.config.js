import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiUrl = process.env.VITE_API_URL || env.VITE_API_URL || '';
  const apiOrigin = apiUrl.replace(/\/api\/?$/, '');

  return {
    plugins: [
      react(),
      {
        name: 'inject-api-preconnect',
        transformIndexHtml() {
          if (!/^https?:\/\//.test(apiOrigin)) return [];
          return [
            { tag: 'link', attrs: { rel: 'preconnect', href: apiOrigin, crossorigin: '' }, injectTo: 'head' },
            { tag: 'link', attrs: { rel: 'dns-prefetch', href: apiOrigin }, injectTo: 'head' },
          ];
        },
      },
    ],
    server: { port: 5173 },
  };
});
