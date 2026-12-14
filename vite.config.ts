import { defineConfig } from 'vite';
import type { PreviewServer, ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';

// macOS stores decomposed filenames; Git and the Linux Pages build use composed filenames.
// Vite checks exact names even on macOS, so adapt only local asset requests there.
function serveMacAssets(server: ViteDevServer | PreviewServer) {
  if (process.platform !== 'darwin') return;
  server.middlewares.use((request, _response, next) => {
    if (request.url?.includes('/assets/')) {
      try {
        const url = new URL(request.url, 'http://localhost');
        request.url = encodeURI(decodeURI(url.pathname).normalize('NFD')) + url.search;
      } catch {
        // Let Vite handle invalid URLs through its normal error response.
      }
    }
    next();
  });
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'macos-asset-filenames',
      configureServer: serveMacAssets,
      configurePreviewServer: serveMacAssets,
    },
  ],
  base: process.env.VITE_BASE_PATH || '/',
  build: { sourcemap: true },
});
