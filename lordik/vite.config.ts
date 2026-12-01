import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// SINGLE=1 npm run build  → один автономный index.html (удобно открыть с телефона/опубликовать как есть)
const single = process.env.SINGLE === '1';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), ...(single ? [viteSingleFile()] : [])],
  build: { target: 'es2020', outDir: single ? 'dist-single' : 'dist' },
});
