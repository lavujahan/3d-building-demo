import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
// base './' lets the finished folder run from any web address or sub-folder
export default defineConfig({ base: './', plugins: [react(), tailwind()], build: { chunkSizeWarningLimit: 1500 } });
