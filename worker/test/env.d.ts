import type { Env as PortfolioEnv } from '../index';

declare module 'cloudflare:workers' {
  namespace Cloudflare {
    interface Env extends PortfolioEnv {
      TEST_MIGRATIONS: D1Migration[];
    }
  }
}
