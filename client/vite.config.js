import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const { VITE_API_URL: apiUrl = '' } = loadEnv(mode, process.cwd(), '');
  if (process.env.VERCEL) {
    let apiEndpoint;
    try {
      apiEndpoint = new URL(apiUrl);
    } catch {
      apiEndpoint = null;
    }

    const apiPath = apiEndpoint && apiEndpoint.pathname.replace(/\/+$/, '');
    const localHost = apiEndpoint && /^(localhost\.?|127\.0\.0\.1|\[?::1\]?)$/i.test(apiEndpoint.hostname);
    const httpProtocol = apiEndpoint && ['http:', 'https:'].includes(apiEndpoint.protocol);
    if (!httpProtocol || !apiPath.endsWith('/api') || localHost) {
      throw new Error('Set VITE_API_URL in Vercel to the public backend URL ending in /api.');
    }
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  };
});
