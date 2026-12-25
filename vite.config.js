import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/porsche-911-gt3-showcase/',
  plugins: [react()],
  server: {
    port: 3000,
    host: true
  }
});
