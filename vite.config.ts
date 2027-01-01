import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import process from 'node:process';
import { createServer, defineConfig, loadEnv, type Connect, type Plugin } from 'vite';

const registerApiRoute = (
  middlewares: Connect.Server,
  route: string,
  loadModule: () => Promise<{ default: (req: unknown, res: unknown) => Promise<void> | void }>,
  logger: { error: (msg: string, opts?: { error?: unknown }) => void },
) => {
  middlewares.use(route, async (req, res, next) => {
    if (!req.method) {
      next();
      return;
    }

    let body: unknown;
    if (req.method === 'POST') {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }

      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        body = raw ? JSON.parse(raw) : {};
      } catch {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'Send a valid JSON request.' }));
        return;
      }
    }

    const requestUrl = new URL(req.url ?? '/', 'http://localhost');
    const apiRequest = {
      method: req.method,
      body,
      headers: req.headers,
      query: Object.fromEntries(requestUrl.searchParams.entries()),
    };
    const apiResponse = {
      status(code: number) {
        res.statusCode = code;
        return apiResponse;
      },
      json(responseBody: unknown) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(responseBody));
      },
    };

    try {
      const mod = await loadModule();
      await mod.default(apiRequest, apiResponse);
    } catch (error) {
      logger.error(`Local API route ${route} failed.`, { error });
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: `The local ${route} service failed. Check the server terminal for details.` }));
      }
    }
  });
};

const localChatApi = (): Plugin => ({
  name: 'local-chat-api',
  configureServer(server) {
    registerApiRoute(
      server.middlewares,
      '/api/chat',
      () => server.ssrLoadModule('/api/chat.ts') as Promise<{ default: (req: unknown, res: unknown) => Promise<void> | void }>,
      server.config.logger,
    );
    registerApiRoute(
      server.middlewares,
      '/api/contact',
      () => server.ssrLoadModule('/api/contact.ts') as Promise<{ default: (req: unknown, res: unknown) => Promise<void> | void }>,
      server.config.logger,
    );
  },
  configurePreviewServer(server) {
    let previewSsrServerPromise: Promise<Awaited<ReturnType<typeof createServer>>> | null = null;
    const getPreviewSsrServer = () => {
      if (!previewSsrServerPromise) {
        previewSsrServerPromise = createServer({
          appType: 'custom',
          server: { middlewareMode: true, hmr: false, watch: null },
        });
      }
      return previewSsrServerPromise;
    };
    registerApiRoute(
      server.middlewares,
      '/api/chat',
      async () => (await getPreviewSsrServer()).ssrLoadModule('/api/chat.ts') as Promise<{ default: (req: unknown, res: unknown) => Promise<void> | void }>,
      server.config.logger,
    );
    registerApiRoute(
      server.middlewares,
      '/api/contact',
      async () => (await getPreviewSsrServer()).ssrLoadModule('/api/contact.ts') as Promise<{ default: (req: unknown, res: unknown) => Promise<void> | void }>,
      server.config.logger,
    );
  },
});

const emitVersionManifest = (buildId: string): Plugin => ({
  name: 'emit-version-manifest',
  apply: 'build',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'version.json',
      source: JSON.stringify({
        buildId,
        builtAt: new Date().toISOString(),
      }),
    });
  },
});

const SERVER_ENV_KEYS = ['GEMINI_API_KEY'];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of SERVER_ENV_KEYS) {
    if (env[key] && !process.env[key]) {
      process.env[key] = env[key];
    }
  }

  const appBuildId =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.VERCEL_DEPLOYMENT_ID ||
    String(Date.now());

  return {
    plugins: [react(), tailwindcss(), localChatApi(), emitVersionManifest(appBuildId)],
    define: {
      __APP_BUILD_ID__: JSON.stringify(appBuildId),
    },
    build: {
      manifest: true,
    },
    resolve: {
      alias: {
        '@': import.meta.dirname ?? path.resolve(''),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify-file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Exclude static assets from watching - images/videos don't need HMR
      // and Windows can lock these files causing EBUSY crashes.
      watch: process.env.DISABLE_HMR === 'true' ? null : {
        ignored: ['**/src/assets/**'],
      },
    },
  };
});
