import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const browserTerminalLogs = (): Plugin => ({
  name: 'browser-terminal-logs',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__dev-client-log', (request, response, next) => {
      if (request.method !== 'POST') {
        next();
        return;
      }

      let body = '';
      request.on('data', chunk => {
        if (body.length < 16_000) body += String(chunk);
      });
      request.on('end', () => {
        try {
          const event = JSON.parse(body) as { level?: string; message?: string; path?: string };
          const message = `[browser ${event.path || '/'}] ${event.message || 'Activity recorded'}`;
          if (event.level === 'error') server.config.logger.error(message);
          else if (event.level === 'warn') server.config.logger.warn(message);
          else server.config.logger.info(message);
        } catch {
          server.config.logger.warn('[browser] Received an unreadable development log.');
        }
        response.statusCode = 204;
        response.end();
      });
    });
  }
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), 'VITE_');
  const supabaseTarget = environment.VITE_SUPABASE_URL;

  return {
    plugins: [react(), browserTerminalLogs()],
    server: supabaseTarget ? {
      proxy: {
        '/api/contact': {
          target: supabaseTarget,
          changeOrigin: true,
          rewrite: () => '/functions/v1/contact'
        }
      }
    } : undefined,
    optimizeDeps: {
      // Bundle Lucide's export graph into one development dependency.
      // Loading every icon module directly causes Edge blockers to reject
      // the unrelated `icons/fingerprint.js` URL and prevents React startup.
      include: ['lucide-react'],
    }
  };
});
