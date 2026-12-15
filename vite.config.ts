import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is published at https://<user>.github.io/unlock-your-world/
// so every asset path must start with /unlock-your-world/ in production.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/unlock-your-world/' : '/',
}));
