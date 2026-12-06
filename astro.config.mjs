import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://zela2000.org',
  trailingSlash: 'always',
  output: 'static',
  integrations: [sitemap()]
});