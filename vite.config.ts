import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
// WhatsApp needs the full web address of the preview picture. Vercel gives its address by itself;
// on other hosting set SITE_URL, for example SITE_URL=https://www.example.com
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', ''), host = env.SITE_URL || env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL || '';
  const site = host ? (/^https?:/.test(host) ? host : 'https://' + host).replace(/\/*$/, '/') : './';
  // base './' lets the finished folder run from any web address or sub-folder
  return { base: './', plugins: [react(), tailwind(), { name: 'share-address', transformIndexHtml: (html: string) => html.replaceAll('__SITE__', site) }], build: { chunkSizeWarningLimit: 1500 } };
});
