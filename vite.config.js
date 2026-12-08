import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Multi-page static site: each page is its own HTML file, so GitHub Pages (or any static server) serves deep links.
export default defineConfig({
    plugins: [react()],
    build: {
        rollupOptions: {
            input: {
                home: resolve(import.meta.dirname, 'index.html'),
                privacy: resolve(import.meta.dirname, 'privacy/index.html'),
                legal: resolve(import.meta.dirname, 'legal/index.html'),
                silent: resolve(import.meta.dirname, 'auth/silent.html')
            }
        }
    }
});
