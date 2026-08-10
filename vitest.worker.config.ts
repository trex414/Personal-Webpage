import path from 'node:path';
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-pool-workers';
import { defineConfig } from 'vitest/config';

export default defineConfig(async () => {
  const migrations = await readD1Migrations(path.join(import.meta.dirname, 'migrations'));
  return {
    plugins: [
      cloudflareTest({
        wrangler: { configPath: './wrangler.jsonc' },
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            ENVIRONMENT: 'development',
            DEV_ADMIN_EMAIL: 'treyrosenfeldt@gmail.com',
            ADMIN_EMAIL: 'treyrosenfeldt@gmail.com',
            ACCESS_TEAM_DOMAIN: 'https://example.cloudflareaccess.com',
            ACCESS_AUD: 'test-audience',
            TURNSTILE_SITE_KEY: '1x00000000000000000000AA'
          }
        }
      })
    ],
    test: {
      setupFiles: ['./worker/test/apply-migrations.ts'],
      include: ['worker/test/**/*.test.ts']
    }
  };
});
