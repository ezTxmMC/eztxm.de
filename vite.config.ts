import { fileURLToPath, URL } from 'node:url'

import mdx from '@mdx-js/rollup'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeHighlight from 'rehype-highlight'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    // MDX has to run before the React transform.
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          rehypeSlug,
          [rehypeAutolinkHeadings, { behavior: 'wrap', properties: { className: ['anchor'] } }],
          // Highlighting happens at build time, so no highlighter ships to the browser.
          // Novus is Kotlin-flavoured, so `nv` blocks borrow the Kotlin grammar.
          [rehypeHighlight, { detect: false, ignoreMissing: true, aliases: { kotlin: ['nv'] } }],
        ],
      }),
    },
    react({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
    tailwindcss(),
  ],
  // /api is the admin API (pnpm api). Same-origin in dev, preview and behind nginx.
  // The Host header must stay the browser's, or the API's origin check rejects logins.
  server: {
    port: 3245,
    proxy: { '/api': { target: 'http://127.0.0.1:3250', changeOrigin: false } },
  },
  preview: {
    port: 3245,
    proxy: { '/api': { target: 'http://127.0.0.1:3250', changeOrigin: false } },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    sourcemap: false,
  },
})
