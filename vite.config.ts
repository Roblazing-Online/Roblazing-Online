import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// IMPORTANT for GitHub Pages: if you publish at
// https://<username>.github.io/<repo-name>/ (a normal project repo), set
// `base` to '/<repo-name>/'. If you publish at the root of
// https://<username>.github.io/ (a repo literally named
// "<username>.github.io"), use base: '/'.
export default defineConfig({
  plugins: [react()],
  base: '/Roblazing-Online/',
  build: {
    outDir: 'dist',
  },
});
