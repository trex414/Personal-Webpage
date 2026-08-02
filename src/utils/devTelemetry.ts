type DevLogLevel = 'info' | 'warn' | 'error';

declare global {
  interface Window {
    __portfolioDevTelemetryInstalled?: boolean;
  }
}

const safeUrl = (value: RequestInfo | URL) => {
  try {
    const raw = typeof value === 'string' ? value : value instanceof URL ? value.href : value.url;
    const url = new URL(raw, window.location.origin);
    return `${url.origin}${url.pathname}`;
  } catch {
    return 'unknown request';
  }
};

const send = (level: DevLogLevel, message: string) => {
  const payload = JSON.stringify({ level, message, path: window.location.pathname });
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/__dev-client-log', new Blob([payload], { type: 'application/json' }));
    return;
  }
  void fetch('/__dev-client-log', { method: 'POST', body: payload, keepalive: true }).catch(() => undefined);
};

export const installDevTelemetry = () => {
  if (!import.meta.env.DEV || window.__portfolioDevTelemetryInstalled) return;
  window.__portfolioDevTelemetryInstalled = true;

  document.addEventListener('click', event => {
    const target = event.target instanceof Element
      ? event.target.closest<HTMLElement>('button, a, [role="button"], input[type="submit"]')
      : null;
    if (!target) return;
    const label = target.getAttribute('aria-label') || target.textContent?.replace(/\s+/g, ' ').trim() || target.tagName.toLowerCase();
    send('info', `Click: ${label.slice(0, 100)}`);
  }, true);

  window.addEventListener('error', event => {
    const message = event.message || 'Unknown browser error';
    if (message.includes('ResizeObserver loop')) return;
    send('error', `Error: ${message}`);
  });

  window.addEventListener('unhandledrejection', event => {
    const reason = event.reason instanceof Error ? event.reason.message : String(event.reason || 'Unknown rejected promise');
    send('error', `Unhandled promise: ${reason.slice(0, 300)}`);
  });

  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (...args) => {
    const requestUrl = safeUrl(args[0]);
    if (requestUrl.endsWith('/__dev-client-log')) return nativeFetch(...args);
    try {
      const response = await nativeFetch(...args);
      if (!response.ok) send('error', `Request failed: ${response.status} ${requestUrl}`);
      return response;
    } catch (error) {
      send('error', `Request could not connect: ${requestUrl} (${error instanceof Error ? error.message : 'unknown error'})`);
      throw error;
    }
  };

  send('info', 'Page ready; development click and error logging is active.');
};
