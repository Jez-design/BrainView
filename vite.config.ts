import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Automatically uses /BrainView/ base path on GitHub Pages builds, and / in local dev
const base =
  process.env.VITE_BASE_PATH ||
  (process.env.GITHUB_ACTIONS === 'true' ? '/BrainView/' : '/');

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});
