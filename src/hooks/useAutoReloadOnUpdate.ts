import { useEffect } from 'react';

const CHECK_INTERVAL_MS = 30_000;
const INITIAL_DELAY_MS = 5_000;
const RELOAD_STORAGE_KEY = 'portfolio_reloaded_build_id';
const PRELOAD_RELOAD_KEY = 'portfolio_preload_error_reloaded_at';
const PRELOAD_COOLDOWN_MS = 15_000;

interface VersionManifest {
  buildId?: string;
  builtAt?: string;
}

const currentBuildId = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : '';

function reloadOnceForBuild(nextBuildId: string) {
  try {
    if (window.sessionStorage.getItem(RELOAD_STORAGE_KEY) === nextBuildId) {
      return;
    }
    window.sessionStorage.setItem(RELOAD_STORAGE_KEY, nextBuildId);
  } catch {
    // Proceed even if sessionStorage is unavailable.
  }
  window.location.reload();
}

export function useAutoReloadOnUpdate() {
  useEffect(() => {
    if (!import.meta.env.PROD || !currentBuildId) return undefined;

    let cancelled = false;
    let checking = false;

    const checkForUpdate = async () => {
      if (cancelled || checking || document.hidden) return;
      checking = true;
      try {
        const response = await fetch(`/version.json?t=${Date.now()}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (!response.ok) return;
        const manifest = (await response.json()) as VersionManifest;
        if (
          !cancelled &&
          typeof manifest.buildId === 'string' &&
          manifest.buildId.length > 0 &&
          manifest.buildId !== currentBuildId
        ) {
          reloadOnceForBuild(manifest.buildId);
        }
      } catch {
        // Ignore transient offline/network errors and retry on the next tick.
      } finally {
        checking = false;
      }
    };

    const handleVisibilityOrFocus = () => {
      if (!document.hidden) {
        void checkForUpdate();
      }
    };

    const handlePreloadError = (event: Event) => {
      try {
        const lastReload = Number(window.sessionStorage.getItem(PRELOAD_RELOAD_KEY) || '0');
        if (Date.now() - lastReload < PRELOAD_COOLDOWN_MS) return;
        window.sessionStorage.setItem(PRELOAD_RELOAD_KEY, String(Date.now()));
      } catch {
        // Proceed with reload.
      }
      event.preventDefault();
      window.location.reload();
    };

    const initialTimer = window.setTimeout(() => {
      void checkForUpdate();
    }, INITIAL_DELAY_MS);
    const intervalId = window.setInterval(() => {
      void checkForUpdate();
    }, CHECK_INTERVAL_MS);

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('online', handleVisibilityOrFocus);
    window.addEventListener('vite:preloadError', handlePreloadError);

    return () => {
      cancelled = true;
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('online', handleVisibilityOrFocus);
      window.removeEventListener('vite:preloadError', handlePreloadError);
    };
  }, []);
}
