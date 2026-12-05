import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build:demo` makes a single self-contained HTML file that runs with
// sample results and no backend (for sharing a quick preview).
export default defineConfig(({ mode }) => {
  const demo = mode === 'demo';
  return {
    root: 'client',
    plugins: [react(), ...(demo ? [viteSingleFile()] : [])],
    define: { __LITMUS_DEMO__: JSON.stringify(demo) },
    server: {
      port: 5173,
      proxy: { '/api': 'http://localhost:3001' },
    },
    build: {
      outDir: demo ? 'dist-demo' : 'dist',
      emptyOutDir: true,
    },
  };
});
