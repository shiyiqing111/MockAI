import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import {
  AnalyzeRequestError,
  parseAnalyzeInput,
  runInterviewAnalysis,
} from './lib/interview-analysis';

function apiDevPlugin(mode: string) {
  const env = loadEnv(mode, '.', '');

  return {
    name: 'mock-ai-api-dev',
    configureServer(server: { middlewares: { use: Function } }) {
      server.middlewares.use(
        async (
          req: { method?: string; url?: string; on: Function },
          res: {
            statusCode: number;
            setHeader: Function;
            end: Function;
          },
          next: () => void,
        ) => {
          if (req.url !== '/api/analyze') return next();

          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          if (req.method !== 'POST') {
            res.statusCode = 405;
            res.end(JSON.stringify({ error: 'Method not allowed' }));
            return;
          }

          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => chunks.push(chunk));
          req.on('end', async () => {
            try {
              const raw = JSON.parse(Buffer.concat(chunks).toString());
              const input = parseAnalyzeInput(raw);
              const result = await runInterviewAnalysis(input, env);
              res.statusCode = 200;
              res.end(JSON.stringify({ result }));
            } catch (error: unknown) {
              res.statusCode = error instanceof AnalyzeRequestError ? 400 : 500;
              res.end(
                JSON.stringify({
                  error:
                    error instanceof Error ? error.message : '服务器处理失败',
                }),
              );
            }
          });
        },
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), apiDevPlugin(mode)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
  },
}));
