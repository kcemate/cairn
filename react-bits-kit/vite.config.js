import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  build: {
    outDir: path.resolve(__dirname, '../public/assets'),
    emptyOutDir: false,
    cssCodeSplit: false,
    sourcemap: false,
    minify: 'esbuild',
    lib: {
      entry: path.resolve(__dirname, 'src/islands.jsx'),
      name: 'GroundTruthReactBits',
      formats: ['iife'],
      fileName: () => 'react-bits-islands.js'
    },
    rollupOptions: {
      output: {
        banner: '/*! Third-party licenses: /third-party-licenses.txt */',
        assetFileNames: assetInfo => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'react-bits-islands.css';
          }
          return 'react-bits-[name][extname]';
        }
      }
    }
  }
});
