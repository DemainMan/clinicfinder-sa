import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isProd = mode === 'production';

  // Auto-enable real local HTTPS whenever local mkcert TLS certificates exist in certs/
  const certFile = path.resolve(process.cwd(), env.VITE_SSL_CERT_FILE || 'certs/localhost.pem');
  const keyFile = path.resolve(process.cwd(), env.VITE_SSL_KEY_FILE || 'certs/localhost-key.pem');
  const localHttps =
    fs.existsSync(certFile) && fs.existsSync(keyFile)
      ? {
          cert: fs.readFileSync(certFile),
          key: fs.readFileSync(keyFile),
        }
      : undefined;

  // Parse allowed HTTPS CORS origins in production
  const rawOrigins = env.VITE_CORS_ALLOWED_ORIGINS || env.VITE_APP_BASE_URL || '';
  const prodAllowedOrigins = rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o.startsWith('https://'));

  const securityHeaders = {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(self), camera=(), microphone=(), payment=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
  };

  return {
    base: env.VITE_BASE_PATH || './',
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: Number(env.PORT || 5173),
      https: localHttps,
      allowedHosts: true,
      cors: isProd
        ? {
            origin: prodAllowedOrigins.length > 0 ? prodAllowedOrigins : false,
            methods: ['GET', 'HEAD', 'OPTIONS'],
            credentials: false,
          }
        : true,
      headers: localHttps ? securityHeaders : undefined,
    },
    preview: {
      host: '0.0.0.0',
      port: Number(env.PORT || 5173),
      https: localHttps,
      allowedHosts: true,
      cors: {
        origin: prodAllowedOrigins.length > 0 ? prodAllowedOrigins : true,
        methods: ['GET', 'HEAD', 'OPTIONS'],
      },
      headers: securityHeaders,
    },
  };
});
