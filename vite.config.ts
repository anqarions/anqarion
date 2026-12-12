import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

import siteConfiguration from './.figma/make/site.json'
import {
  FOUNDER_ID, FOUNDER_SAME_AS, HOME_PAGE_ID, ORG_ALT_NAMES, ORG_ID, ORG_NODE, ORG_SAME_AS,
  ROBOTS, ROUTE_META, SITE_ALT_NAMES, SITE_URL, WEBSITE_ID, WEBSITE_NODE,
} from './src/seo.ts'
import { CAPABILITIES, ENGAGEMENTS, PROCESS, SERVICE_FAQ } from './src/services-data.ts'


// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // .figma/make/deploy-preview passes `--mode development` for cached-preview builds.
  const emitSourcemaps = mode === 'development'

  return {
    base: process.env.FIGMA_PUBLIC_URL ? `${process.env.FIGMA_PUBLIC_URL}/` : '/',
    build: {
      sourcemap: emitSourcemaps ? 'inline' : false,
      minify: !emitSourcemaps,
    },
    plugins: [
react(),
      tailwindcss(),
      figmaSiteConfiguration(siteConfiguration),
      figmaErrorOverlayReplay(),
      figmaReactRefreshBoundaryFallback(),
      figmaMakeKitPlugin({ storiesGlob: '/src/**/*.stories.{ts,tsx,js,jsx}' }),
      figmaLinkedPackageSourcemaps(),
      inlineCriticalAssets(),
      preloadHeroFonts(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
      strictPort: true,
      watch: {
        ignored: [
          '**/.figma/**',
],
      },
    },
    preview: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
    },
  }
})

type FigmaSiteConfiguration = {
  title?: string
  description?: string
  language?: string
  robots?: {
    index?: boolean
  }
  icons?: {
    icon?: string
  }
  openGraph?: {
    image?: string
    title?: string
    description?: string
  }
  analytics?: {
    googleAnalyticsId?: string
  }
  customScripts?: {
    headStart?: string
    headEnd?: string
    bodyStart?: string
    bodyEnd?: string
  }
  accessibility?: {
    addBypassLinks?: boolean
  }
}

/** Applies /.figma/make/site.json to the generated document shell. */
function figmaSiteConfiguration(config: FigmaSiteConfiguration): Plugin {
  function sanitizeHtmlValue(value: string | undefined): string {
    return value?.replace(/[^a-zA-Z0-9_-]/g, '') || ''
  }
  function escapeHtmlText(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
  function replaceHtmlCommentSlot(html: string, slotName: string, content: string): string {
    return html.replace(`<!-- ${slotName} -->`, content)
  }

  const title = config.title ?? "Figma Make App"
  const description = config.description ?? ''
  // Imported HTML keeps its own favicon. New Makes use PNG because Google Search does not
  // support SVG favicons, even though browsers do.
  const favicon = config.icons?.icon ?? '/favicon.png'
  const socialImage = config.openGraph?.image ?? ''
  // Link preview text can differ from the page <title>; when set, og:description is left out so previews show only this line
  const socialTitle = config.openGraph?.title ?? ''
  const socialDescription = config.openGraph?.description ?? ''
  const language = sanitizeHtmlValue(config.language) || 'en'
  const googleAnalyticsId = sanitizeHtmlValue(config.analytics?.googleAnalyticsId)
  const headStart = config.customScripts?.headStart ?? ''
  const headEnd = config.customScripts?.headEnd ?? ''
  const bodyStart = config.customScripts?.bodyStart ?? ''
  const bodyEnd = config.customScripts?.bodyEnd ?? ''
  const robotsTxt = config.robots?.index === false ? 'User-agent: *\nDisallow: /\n' : ''

  return {
    name: 'figma-site-configuration',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!robotsTxt || req.url?.split('?')[0] !== '/robots.txt') return next()

        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(robotsTxt)
      })
    },
    generateBundle() {
      if (!robotsTxt) return

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: robotsTxt,
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let result = html
        result = replaceHtmlCommentSlot(result, 'figma:lang', language)
        result = replaceHtmlCommentSlot(result, 'figma:title', escapeHtmlText(title))
        result = replaceHtmlCommentSlot(result, 'figma:head-start', headStart)
        result = replaceHtmlCommentSlot(result, 'figma:head-end', headEnd)
        result = replaceHtmlCommentSlot(result, 'figma:body-start', bodyStart)
        result = replaceHtmlCommentSlot(result, 'figma:body-end', bodyEnd)

        const tags: HtmlTagDescriptor[] = []
        if (description) {
          tags.push({ tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' })
        }
        if (config.robots?.index === false) {
          tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' })
        }
        if (favicon) {
          tags.push({ tag: 'link', attrs: { rel: 'icon', href: favicon }, injectTo: 'head' })
        }
        if (socialTitle || title) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:title', content: socialTitle || title }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:title', content: socialTitle || title }, injectTo: 'head' },
          )
        }
        if (socialDescription || (description && !socialTitle)) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:description', content: socialDescription || description }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:description', content: socialDescription || description }, injectTo: 'head' },
          )
        }
        if (socialImage) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:image', content: socialImage }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:height', content: '630' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:alt', content: socialTitle || title }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: socialImage }, injectTo: 'head' },
          )
        }

        if (googleAnalyticsId) {
          tags.push(
            {
              tag: 'script',
              attrs: {
                async: true,
                src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
              },
              injectTo: 'head',
            },
            {
              tag: 'script',
              children: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(googleAnalyticsId)});
`,
              injectTo: 'head',
            },
          )
        }

        if (config.accessibility?.addBypassLinks) {
          tags.push(
            {
              tag: 'style',
              children: `
  .figma-bypass-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 2147483647;
    transform: translateY(-150%);
    border-radius: 6px;
    background: #111827;
    color: #fff;
    padding: 8px 12px;
    font: 600 14px/1.2 system-ui, sans-serif;
    text-decoration: none;
  }
  .figma-bypass-link:focus {
    transform: translateY(0);
  }
`,
              injectTo: 'head',
            },
            {
              tag: 'a',
              attrs: { class: 'figma-bypass-link', href: '#root' },
              children: 'Skip to content',
              injectTo: 'body-prepend',
            },
          )
        }

        return {
          html: result,
          tags,
        }
      },
    },
  }
}

/**
 * Replay the most recent build error to clients that connect after
 * it was first broadcast. Vite buffers an error payload only while
 * no clients are connected and clears the buffer on the first
 * reconnect (see `bufferedMessage` in `createWebSocketServer`), so
 * if the preview iframe reloads after Vite already delivered an
 * error to a live socket, the new socket misses the payload and
 * the overlay stays hidden even though the build is still broken.
 * We intercept `ws.send` to remember the latest error and replay
 * it on every new connection; the cache clears on a successful
 * `update` or `full-reload` so a stale overlay can't survive a
 * fixed build.
 */
function figmaErrorOverlayReplay(): Plugin {
  return {
    name: 'figma-error-overlay-replay',
    apply: 'serve',
    configureServer(server) {
      let lastError: object | null = null

      const origSend = server.ws.send.bind(server.ws) as (...args: any[]) => void
      server.ws.send = ((...args: any[]) => {
        const payload = args[0]
        if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
          const type = (payload as { type?: string }).type
          if (type === 'error') {
            lastError = payload as object
          } else if (type === 'update' || type === 'full-reload') {
            lastError = null
          }
        }
        return origSend(...args)
      }) as typeof server.ws.send

      server.ws.on('connection', (socket) => {
        if (lastError !== null) {
          socket.send(JSON.stringify(lastError))
        }
      })
    },
  }
}

/**
 * Reload when a module that previously defined a React Refresh boundary stops
 * defining one. This happens when an agent moves a component into a new file
 * and replaces the old module with a re-export:
 *
 *   export { default } from './app/App'
 *
 * Vite otherwise accepts the update using the previous module's HMR boundary,
 * but the re-export-only transform no longer registers a replacement for the
 * mounted component family. React reports a successful refresh while leaving
 * the old tree mounted until the page is reloaded.
 */
function figmaReactRefreshBoundaryFallback(): Plugin {
  type ModuleNode = import('vite').ModuleNode
  const hadRefreshBoundary = new Map<string, boolean>()
  const lostRefreshBoundaries = new Set<string>()
  let sendFullReload: (() => void) | null = null

  return {
    name: 'figma-react-refresh-boundary-fallback',
    apply: 'serve',
    enforce: 'post',
    configureServer(server) {
      sendFullReload = () => server.ws.send({ type: 'full-reload', path: '*' })
    },
    handleHotUpdate({ modules, server, timestamp }) {
      if (lostRefreshBoundaries.size === 0) return

      const visited = new Set<ModuleNode>()
      const pending = [...modules]
      while (pending.length > 0) {
        const current = pending.pop()
        if (!current || visited.has(current)) continue
        visited.add(current)

        const moduleId = current.id?.split('?')[0]
        if (moduleId && lostRefreshBoundaries.has(moduleId)) {
          const invalidated = new Set<ModuleNode>()
          for (const updatedModule of modules) {
            server.moduleGraph.invalidateModule(updatedModule, invalidated, timestamp, true)
          }
          sendFullReload?.()
          return []
        }

        pending.push(...current.importers)
      }
    },
    transform(code, id) {
      if (!/\.[jt]sx?(?:\?|$)/.test(id) || id.includes('/node_modules/')) return null

      const moduleId = id.split('?')[0] ?? id
      const hasRefreshBoundary = code.includes('registerExportsForReactRefresh')
      const previousHadRefreshBoundary = hadRefreshBoundary.get(moduleId)
      hadRefreshBoundary.set(moduleId, hasRefreshBoundary)

      if (hasRefreshBoundary) lostRefreshBoundaries.delete(moduleId)
      if (previousHadRefreshBoundary && !hasRefreshBoundary) {
        lostRefreshBoundaries.add(moduleId)
        queueMicrotask(() => sendFullReload?.())
      }

      return null
    },
  }
}

/**
 * Serves a blank render-target page at /.figma/make/kit.html that
 * the Figma preview script drives directly. The page exposes a
 * registry of every file matching `storiesGlob` on
 * window.__FIGMA__.stories so the design surface can dynamically
 * import + mount each entry into its own grid view.
 *
 * Dev-only: `apply: 'serve'` gates the plugin to `vite dev`. Prod
 * builds (`vite build`) skip it entirely so the route doesn't leak
 * into shipped bundles.
 */
function figmaMakeKitPlugin(options: { storiesGlob: string | string[] }): Plugin {
  const storiesGlob = Array.isArray(options.storiesGlob) ? options.storiesGlob : [options.storiesGlob]
  const ROUTE = '/.figma/make/kit.html'
  const VIRTUAL_ID = 'virtual:figma-stories'
  const RESOLVED_ID = '\0' + VIRTUAL_ID
  const STORIES_MODULE = `export const stories = import.meta.glob(${JSON.stringify(storiesGlob)})`
  const HTML_BOOTSTRAP = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<div id="figma-make-kit-root"></div>
<script type="module">
  import { stories } from 'virtual:figma-stories'
  window.__FIGMA__ = Object.assign(window.__FIGMA__ ?? {}, { stories })
  window.dispatchEvent(new CustomEvent('figma.ready'))
</script>
</body>
</html>`

  return {
    name: 'figma-make-kit',
    apply: 'serve',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      return STORIES_MODULE
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || ''
        if (url.split('?')[0] !== ROUTE) return next()

        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(url, HTML_BOOTSTRAP))
        } catch (err) {
          next(err as Error)
        }
      })
    },
  }
}

/**
 * Reports the sources of dependencies linked from outside node_modules (pnpm
 * or npm workspaces, `file:`, `link:`) under `node_modules/<name>/`, the way
 * installed packages appear in sourcemaps. Vite otherwise reports their real
 * path, such as `libraries/<name>/`.
 */
function figmaLinkedPackageSourcemaps(): Plugin {
  const packageJson = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'))
  const linkedPackages = Object.keys({ ...packageJson.dependencies, ...packageJson.devDependencies }).flatMap((name) => {
    const installedDir = path.resolve(__dirname, 'node_modules', name)
    try {
      const realDir = fs.realpathSync(installedDir)
      return realDir.split(path.sep).includes('node_modules') ? [] : [{ installedDir, realDir }]
    } catch {
      return []
    }
  })
  const sourceMappingUrl = /\/\/# sourceMappingURL=(\S+)\s*$/

  function installedPath(file: string) {
    const linked = linkedPackages.find(({ realDir }) => file.startsWith(realDir + path.sep))
    return linked && path.join(linked.installedDir, path.relative(linked.realDir, file))
  }
  function readSourceMap(file: string, code: string) {
    const url = sourceMappingUrl.exec(code)?.[1]
    try {
      if (url?.startsWith('data:')) {
        return { map: JSON.parse(Buffer.from(url.split(',')[1], 'base64').toString()), mapDir: path.dirname(file) }
      }
      if (url) {
        const mapFile = path.resolve(path.dirname(file), url)
        return { map: JSON.parse(fs.readFileSync(mapFile, 'utf8')), mapDir: path.dirname(mapFile) }
      }
    } catch {}
    // Without a usable input map, map every line to itself.
    const mappings = code.split('\n').map((_, i) => (i ? 'AACA' : 'AAAA'))
    const map = { version: 3, sources: [file], sourcesContent: [code], names: [], mappings: mappings.join(';') }
    return { map, mapDir: path.dirname(file) }
  }

  return {
    name: 'figma-linked-package-sourcemaps',
    enforce: 'pre',
    load(id) {
      // Leave queried imports such as ?raw and ?url to Vite's own loaders.
      if (id.includes('?') || !/\.[cm]?[jt]sx?$/.test(id) || !installedPath(id)) return null

      const code = fs.readFileSync(id, 'utf8')
      const { map, mapDir } = readSourceMap(id, code)
      const sourceRoot = path.resolve(mapDir, map.sourceRoot ?? '')
      map.sources = map.sources.map((source: string) => {
        const original = path.resolve(sourceRoot, source)
        return installedPath(original) ?? original
      })
      delete map.sourceRoot
      return { code: code.replace(sourceMappingUrl, ''), map }
    },
  }
}

/**
 * Build-only: inline the (small) global stylesheet into index.html so it no longer
 * blocks first paint, and preload the two Open Sans weights used above the fold.
 */
/**
 * Preload the two Open Sans weights the hero paints with (400 body, 500 headings),
 * so the web font is usually in before first paint and the headline never re-wraps.
 */
function preloadHeroFonts(): Plugin {
  return {
    name: 'preload-hero-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) => /open-sans-latin-(400|500)-normal-[\w-]+\.woff2$/.test(f))
        return files.map((f): HtmlTagDescriptor => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${f}`, crossorigin: '' },
          injectTo: 'head-prepend',
        }))
      },
    },
  }
}

function inlineCriticalAssets(): Plugin {
  return {
    name: 'nnd-inline-critical-assets',
    apply: 'build',
    enforce: 'post',
    closeBundle() {
      // Real 404 page: Vercel serves dist/404.html with a 404 status for any path no rewrite matches
      const dist = path.resolve(__dirname, 'dist')
      const index = path.join(dist, 'index.html')
      if (!fs.existsSync(index)) return
      const base = fs.readFileSync(index, 'utf8').replace(HERO_PRELOAD, '')
      const page = base
        .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex">')
        .replace(/<link rel="canonical"[^>]*>/, '')
        .replace(/<meta property="og:url"[^>]*>/, '')
        .replace(/<title>[^<]*<\/title>/, '<title>Page not found | Anqariondevs</title>')
        .replace(/<div id="root">[\s\S]*<\/body>/, '<div id="root"><div class="visually-hidden"><h1>Page not found</h1><p>This page does not exist. Go to the <a href="/">Anqariondevs home page</a>, see our <a href="/services">services</a> or <a href="/start">start a project</a>.</p></div></div>\n  </body>')
      fs.writeFileSync(path.join(dist, '404.html'), page)
      fs.writeFileSync(path.join(dist, 'aidenshoroz.html'), prerenderAidenShoroz(base))
      for (const route of ROUTES) fs.writeFileSync(path.join(dist, `${route.file}.html`), prerenderRoute(base, route))
      fs.writeFileSync(path.join(dist, 'llms-full.txt'), buildLlmsFull(dist))
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html
        let out = html
        for (const [file, asset] of Object.entries(bundle)) {
          if (asset.type !== 'asset' || !file.endsWith('.css')) continue
          const css = typeof asset.source === 'string' ? asset.source : Buffer.from(asset.source).toString('utf8')
          const linkRe = new RegExp(`<link[^>]+href="/${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`)
          if (linkRe.test(out)) out = out.replace(linkRe, () => `<style>${css}</style>`)
        }
        const fonts = Object.keys(bundle).filter((f) => /open-sans-latin-400-normal-[^/]+\.woff2$/.test(f))
        const preloads =
          fonts.map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin>`).join('') +
          HERO_PRELOAD
        return syncHomeJsonLd(out).replace('</title>', `</title>${preloads}`)
      },
    },
  }
}

const CO_FOUNDERS: Array<Record<string, unknown>> = [
  { '@type': 'Person', '@id': `${SITE_URL}/shajidbinkhorshed#person`, name: 'Shajid Bin Khorshed', jobTitle: 'Chief Creative Officer & Co-founder',
    url: `${SITE_URL}/shajidbinkhorshed`, worksFor: { '@id': ORG_ID }, image: `${SITE_URL}/images/people/shajid-bin-khorshed-cco-anqarion.jpg`,
    sameAs: ['https://www.linkedin.com/in/shajid-bin-khorshed-8541a7356', 'https://www.instagram.com/fazribnsabr27/'] },
  { '@type': 'Person', '@id': `${SITE_URL}/shahmirahmedriddo#person`, name: 'Shahmir Ahmed Riddo', alternateName: ['Ahmed Shahmir Riddo', 'Shahmir Riddo', 'Riddo'], jobTitle: 'Chief Technology Officer & Co-founder',
    url: `${SITE_URL}/shahmirahmedriddo`, worksFor: { '@id': ORG_ID }, image: `${SITE_URL}/images/people/shahmir-ahmed-riddo-cto-anqarion.jpg`,
    sameAs: ['https://www.linkedin.com/in/ahmed-shahmir-riddo-776092297/', 'https://github.com/Shahmir-Riddo', 'https://www.instagram.com/riddo.nt/'] },
]

/** Keeps the hand-written index.html JSON-LD in step with src/seo.ts: profiles, alternate names, home title. */
function syncHomeJsonLd(html: string): string {
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open: string, json: string, close: string) => {
    const ld = JSON.parse(json)
    for (const node of ld['@graph'] ?? []) {
      if (node['@id'] === ORG_ID) Object.assign(node, { name: ORG_NODE.name, alternateName: ORG_ALT_NAMES, sameAs: ORG_SAME_AS, founder: ORG_NODE.founder, description: 'Anqarion is an independent digital studio building secure websites, web apps and systems for industrial businesses and new businesses.' })
      if (node['@id'] === FOUNDER_ID) Object.assign(node, { sameAs: FOUNDER_SAME_AS, jobTitle: 'Chief Executive Officer & Co-founder' })
      if (node['@id'] === WEBSITE_ID) Object.assign(node, { name: WEBSITE_NODE.name, alternateName: SITE_ALT_NAMES })
      if (node['@id'] === HOME_PAGE_ID) Object.assign(node, { name: ROUTE_META['/'].title, description: ROUTE_META['/'].description })
      if (node['@type'] === 'ImageObject') Object.assign(node, imageNode(node))
      if (node['@type'] === 'ImageObject' && isIllustration(node)) for (const k of RIGHTS_KEYS) delete node[k]
    }
    // Co-founders, so the home page alone tells search engines who founded the studio
    const ids = new Set((ld['@graph'] ?? []).map((n: Record<string, unknown>) => n['@id']))
    for (const p of CO_FOUNDERS) if (!ids.has(p['@id'])) ld['@graph'].push(p)
    return open + JSON.stringify(ld) + close
  })
}

/* ---------- /aidenshoroz prerender (crawlers and Google Images see the profile without JS) ---------- */
const AIDEN = {
  url: 'https://anqarion.com/aidenshoroz',
  ...ROUTE_META['/aidenshoroz'],
  image: 'https://anqarion.com/images/people/aiden-shoroz-ceo-founder-anqarion.jpg',
  sameAs: FOUNDER_SAME_AS,
}

function prerenderAidenShoroz(index: string): string {
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const meta = (html: string, attr: 'name' | 'property', key: string, value: string) => {
    const re = new RegExp(`<meta ${attr}="${key}"[^>]*>`)
    const tag = `<meta ${attr}="${key}" content="${esc(value)}">`
    return re.test(html) ? html.replace(re, tag) : html.replace('</title>', `</title>${tag}`)
  }
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage', '@id': AIDEN.url, url: AIDEN.url, name: AIDEN.title, description: AIDEN.description,
        inLanguage: 'en', isPartOf: { '@id': WEBSITE_ID },
        primaryImageOfPage: { '@id': `${AIDEN.url}#portrait` }, mainEntity: { '@id': `${AIDEN.url}#aiden` },
      },
      {
        '@type': 'ImageObject', '@id': `${AIDEN.url}#portrait`, url: AIDEN.image, contentUrl: AIDEN.image,
        width: 720, height: 975, name: 'Aiden Shoroz',
        creditText: 'Anqarion', copyrightNotice: '© 2026 Aiden Shoroz', license: 'https://anqarion.com/legal', acquireLicensePage: 'https://anqarion.com/aidenshoroz', creator: { '@id': `${AIDEN.url}#aiden` },
        caption: 'Aiden Shoroz (Shafayet Islam Shoroz), CEO and Co-founder of Anqarion', representativeOfPage: true,
      },
      {
        '@type': 'Person', '@id': `${AIDEN.url}#aiden`, name: 'Aiden Shoroz',
        alternateName: ['Shafayet Islam Shoroz', 'Shoroz', 'aidnth14', 'Aiden'],
        givenName: 'Shafayet', familyName: 'Shoroz', jobTitle: 'Chief Executive Officer & Co-founder',
        description: AIDEN.description, url: AIDEN.url, image: { '@id': `${AIDEN.url}#portrait` },
        email: ['mailto:ceo@anqariondevs.com', 'mailto:shafayets631@gmail.com'],
        worksFor: [
          { '@id': ORG_ID },
          { '@type': 'Organization', '@id': 'https://heydearly.com/#org', name: 'Dearly', url: 'https://heydearly.com/' },
        ],
        knowsAbout: ['Software Engineering', 'System Design', 'Web Infrastructure', 'Database Architecture', 'Rapid Deployment'],
        sameAs: AIDEN.sameAs,
        telephone: '+8801352569346',
        hasCredential: [
          { '@type': 'EducationalOccupationalCredential', name: "AI in Healthcare Capstone", credentialCategory: 'certificate', dateCreated: '2026-08-21', recognizedBy: { '@type': 'CollegeOrUniversity', name: "Stanford University", url: 'https://www.stanford.edu' }, provider: { '@type': 'Organization', name: 'Coursera', url: 'https://www.coursera.org' } },
          { '@type': 'EducationalOccupationalCredential', name: "Artificial Intelligence 101", credentialCategory: 'certificate', dateCreated: '2026-06-25', recognizedBy: { '@type': 'CollegeOrUniversity', name: "Harvard University", url: 'https://www.harvard.edu' }, provider: { '@type': 'Organization', name: 'Coursera', url: 'https://www.coursera.org' } },
          { '@type': 'EducationalOccupationalCredential', name: "Robotics: Autonomous Mobile Robots", credentialCategory: 'certificate', dateCreated: '2025-11-07', recognizedBy: { '@type': 'CollegeOrUniversity', name: "University of Pennsylvania", url: 'https://www.upenn.edu' }, provider: { '@type': 'Organization', name: 'Coursera', url: 'https://www.coursera.org' } },
          { '@type': 'EducationalOccupationalCredential', name: "HTML, CSS and JavaScript for Web Developers", credentialCategory: 'certificate', dateCreated: '2024-03-09', recognizedBy: { '@type': 'CollegeOrUniversity', name: "Johns Hopkins University", url: 'https://www.jhu.edu' }, provider: { '@type': 'Organization', name: 'Coursera', url: 'https://www.coursera.org' } },
        ],
      },
      ORG_NODE,
      WEBSITE_NODE,
    ],
  }
  let html = index
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(AIDEN.title)}</title>`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${AIDEN.url}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`)
  html = meta(html, 'name', 'description', AIDEN.description)
  html = meta(html, 'name', 'keywords', 'Aiden Shoroz, Shafayet Islam Shoroz, Shoroz, aidnth14, Anqariondevs CEO, systems architect, software engineer')
  html = meta(html, 'name', 'robots', ROBOTS)
  html = meta(html, 'property', 'og:type', 'profile')
  html = meta(html, 'property', 'og:url', AIDEN.url)
  html = meta(html, 'property', 'og:title', AIDEN.title)
  html = meta(html, 'property', 'og:description', AIDEN.description)
  html = meta(html, 'property', 'og:image', AIDEN.image)
  html = meta(html, 'property', 'og:image:width', '720')
  html = meta(html, 'property', 'og:image:height', '975')
  html = meta(html, 'property', 'og:image:alt', 'Aiden Shoroz, CEO and Co-founder of Anqariondevs')
  html = meta(html, 'name', 'twitter:title', AIDEN.title)
  html = meta(html, 'name', 'twitter:description', AIDEN.description)
  html = meta(html, 'name', 'twitter:image', AIDEN.image)
  html = html.replace('</title>', '</title><link rel="preload" as="image" href="/images/people/aiden-shoroz-ceo-founder-anqarion.webp" type="image/webp" fetchpriority="high">')
  const links = AIDEN.sameAs.map((u) => `<a href="${u}" rel="me">${u.replace('https://', '').replace('www.', '')}</a>`).join(' ')
  const shell = `<div id="root"><div class="visually-hidden">
<article>
<h1>Aiden Shoroz</h1>
<p>Shafayet Islam Shoroz. Chief Executive Officer (CEO) and Co-founder of <a href="/">Anqariondevs</a>. Digital systems architect.</p>
<picture><source srcset="/images/people/aiden-shoroz-ceo-founder-anqarion.webp" type="image/webp"><img src="/images/people/aiden-shoroz-ceo-founder-anqarion.jpg" alt="Aiden Shoroz, CEO and Co-founder of Anqarion" width="720" height="975" fetchpriority="high"></picture>
<p>Aiden Shoroz is the CEO and co-founder of Anqariondevs and a digital systems architect, building high performance web infrastructure, scalable database ecosystems and rapid digital deployments with a focus on secure system design and zero bloat architecture.</p>
<h2>Focus</h2>
<h3>System design</h3><p>Architecture planned before code: how data flows, who can access what and how it scales.</p>
<h3>Web infrastructure</h3><p>High performance web infrastructure shipped through zero downtime pipelines.</p>
<h3>Database architecture</h3><p>Scalable database ecosystems designed around how each business actually works.</p>
<h3>Rapid deployment</h3><p>From first commit to production fast, without trading away security.</p>
<h3>Software engineering</h3><p>Zero bloat code that stays fast, readable and easy to hand over.</p>
<h2>Leading Anqariondevs</h2>
<p>Anqariondevs is an independent digital studio building secure websites, web apps and systems for industrial businesses and new businesses launching on day one. See <a href="/services">services</a>, <a href="/projects">projects</a> or <a href="/start">start a project</a>.</p>
<h2>Ventures</h2>
<p>Co-founder of <a href="/">Anqariondevs</a> and founder of <a href="https://heydearly.com/">Dearly</a>.</p>
<p>Co-founded Anqariondevs with <a href="/shajidbinkhorshed">Shajid Bin Khorshed</a> (CCO) and <a href="/shahmirahmedriddo">Shahmir Ahmed Riddo</a> (CTO).</p>
<h2>Projects</h2>
<p><a href="https://heydearly.xyz/">Dearly</a>, a letters and bouquets app. <a href="https://heywishme.vercel.app/">WishMe</a>. <a href="https://github.com/aidnth14/img2mesh">img2mesh</a>, an image to 3D mesh project on GitHub.</p>
<h2>Education and certifications</h2>
<ul><li>AI in Healthcare Capstone, Stanford University (via Coursera), Aug 21, 2026</li><li>Artificial Intelligence 101, Harvard University (via Coursera), Jun 25, 2026</li><li>Robotics: Autonomous Mobile Robots, University of Pennsylvania (via Coursera), Nov 7, 2025</li><li>HTML, CSS and JavaScript for Web Developers, Johns Hopkins University (via Coursera), Mar 9, 2024</li></ul>
<h2>Find Aiden online</h2>
<p>${links}</p>
<p>WhatsApp: <a href="https://wa.me/8801352569346">+880 1352 569346</a></p>
<p>Email: <a href="mailto:ceo@anqariondevs.com">ceo@anqariondevs.com</a>, <a href="mailto:shafayets631@gmail.com">shafayets631@gmail.com</a></p>
</article>
</div></div>`
  return html.replace(/<div id="root">[\s\S]*<\/body>/, `${shell}\n  </body>`)
}

/* ---------- Per-route prerender: every page gets its own head + crawlable content ---------- */
/** Rights metadata on every ImageObject so Google Images shows credit, creator and the Licensable badge. */
const IMAGE_RIGHTS = {
  creditText: 'Anqarion',
  creator: { '@id': ORG_ID },
  copyrightHolder: { '@id': ORG_ID },
  copyrightNotice: '© 2026 Anqarion',
  license: `${SITE_URL}/legal#copyright`,
  acquireLicensePage: `${SITE_URL}/start`,
}
const RIGHTS_KEYS = ['creditText', 'creator', 'copyrightHolder', 'copyrightNotice', 'license', 'acquireLicensePage']
/** The illustrations have no recorded source, so we never claim authorship or copyright over them. */
const isIllustration = (im: Record<string, unknown>) => String(im.contentUrl ?? im.url ?? im['@id'] ?? '').includes('/images/illustrations/')
function imageNode(im: Record<string, unknown>): Record<string, unknown> {
  if (isIllustration(im)) return Object.fromEntries(Object.entries(im).filter(([k]) => !RIGHTS_KEYS.includes(k)))
  return { ...im, ...IMAGE_RIGHTS }
}
const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const HERO_PRELOAD =
  '<link rel="preload" as="image" href="/images/illustrations/anqarion-developer-building-product-640.webp" imagesrcset="/images/illustrations/anqarion-developer-building-product-480.webp 480w, /images/illustrations/anqarion-developer-building-product-640.webp 640w, /images/illustrations/anqarion-developer-building-product-960.webp 960w, /images/illustrations/anqarion-developer-building-product.webp 1135w" imagesizes="(max-width: 600px) calc(100vw - 48px), (max-width: 1100px) 46vw, 44vw" fetchpriority="high">'

type Route = { file: string; path: string; name: string; title: string; description: string; body: string; images?: Array<Record<string, unknown>>; extraLd?: Array<Record<string, unknown>>; preload?: string; pageType?: string; dateModified?: string }

/* Crawlable copy for the rebuilt Services, Projects and Legal pages, generated from the same data the pages render */
const LEGAL_UPDATED = '2026-12-11'
const SERVICES_BODY = `<h1>Websites, web apps and the systems behind them</h1>
<p>One senior Anqarion team designs, builds, secures and ships it all, for industrial businesses and companies starting on day one.</p>
<h2>What we build</h2>
${CAPABILITIES.map((c) => `<h3>${esc(c.title)}</h3><p>${esc(c.desc)} Includes: ${esc(c.items.join(', '))}.</p>`).join('\n')}
<h2>Three ways to work with us</h2>
${ENGAGEMENTS.map((m) => `<h3>${esc(m.title)} (${esc(m.timeline)})</h3><p>${esc(m.bestFor)} Includes: ${esc(m.includes.join(', '))}.</p>`).join('\n')}
<h2>In every build</h2>
<p>Live staging from week one, a direct line to the engineers, secure system design, SEO from the first line of code, automated daily backups and full ownership of the repository, documentation, credentials and intellectual property at launch.</p>
<h2>How a project runs</h2>
${PROCESS.map((s) => `<h3>${esc(s.title)} (${esc(s.when)})</h3><p>${esc(s.text)}</p>`).join('\n')}
<h2>Questions, answered</h2>
${SERVICE_FAQ.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n')}
<p>See our <a href="/projects">projects</a>, read the <a href="/legal">terms and privacy policy</a> or <a href="/start">start a project</a>.</p>`

const SERVICES_LD: Array<Record<string, unknown>> = [
  ...ENGAGEMENTS.map((m) => ({
    '@type': 'Service', '@id': `${SITE_URL}/services#${m.id}`, name: m.title, serviceType: 'Web design and development',
    description: `${m.bestFor} Typical timeline: ${m.timeline}.`, provider: { '@id': ORG_ID },
    areaServed: [{ '@type': 'Country', name: 'Bangladesh' }, 'Worldwide'], url: `${SITE_URL}/services#${m.id}`,
  })),
  {
    '@type': 'FAQPage', '@id': `${SITE_URL}/services#faq`,
    mainEntity: SERVICE_FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
]

const WORK = [
  { id: 'polrware', name: 'Polrware', url: 'https://polrware.vercel.app/', image: `${SITE_URL}/images/work/anqarion-polrware-storefront-homepage.jpg`, about: 'Winter outerwear storefront with interactive product views and a Build a Look outfit builder.' },
  { id: 'drydown', name: 'Drydown', url: 'https://drydown.space/', image: `${SITE_URL}/images/work/anqarion-drydown-fragrance-diary-homepage.jpg`, about: 'Fragrance diary and catalogue web app with instant search across 24,000+ entries.' },
  { id: 'pivenllya', name: 'piven llya', url: 'https://pllya.vercel.app/', image: `${SITE_URL}/images/work/anqarion-piven-llya-video-editor-portfolio-homepage.jpg`, about: 'Video editor portfolio with a live WebGL ASCII hero and 141 clips streamed from Google Drive.' },
]
const PROJECTS_LD: Array<Record<string, unknown>> = [{
  '@type': 'ItemList', '@id': `${SITE_URL}/projects#work`, name: 'Anqarion projects', numberOfItems: WORK.length,
  itemListElement: WORK.map((w, i) => ({
    '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/projects#${w.id}`,
    item: { '@type': 'CreativeWork', name: w.name, url: w.url, image: w.image, description: w.about, creator: { '@id': ORG_ID }, dateCreated: '2026' },
  })),
}]

const LEGAL_BODY = `<h1>Terms, privacy and refunds</h1>
<p>Clear rules with zero fine print traps: everything we agree to when you visit anqarion.com or hire Anqarion, under the laws of Bangladesh. Effective and last updated ${LEGAL_UPDATED}.</p>
<h2>Terms of service</h2>
<p>Anqarion (Anqariondevs) is an independent digital studio based in Bangladesh. Every project is quoted individually; quotes stay valid for 30 days unless they say otherwise. Electronic confirmation counts under the Information and Communication Technology Act 2006 and the agreement is governed by the Contract Act 1872. A 50% advance is due before development starts and the balance at launch. Prices exclude VAT; VAT or tax deducted at source under the VAT and Supplementary Duty Act 2012 or the Income Tax Act 2023 counts as paid once the certificate is shared. Liability is limited to the fees paid for the project, without limiting rights under the Consumer Rights Protection Act 2009. Disputes go to good faith negotiation for 30 days, then arbitration under the Arbitration Act 2001 if both sides agree, otherwise the competent courts of Bangladesh.</p>
<h2>Refunds and cancellation</h2>
<p>Cancel within two days of confirming a project for a full refund of the advance. After two days the advance is nonrefundable and completed work is billed. Approved refunds are sent within 10 working days through the original payment channel.</p>
<h2>Privacy policy</h2>
<p>Anqarion is the data fiduciary under the Personal Data Protection Act 2026. The start a project form collects name, email, optional mobile number, project or meeting details and your message. The site chat runs in your browser and is never sent to us. Hosting logs record IP address and browser type for security. No analytics, advertising or tracking cookies. Processors: Vercel (hosting) and Brevo (email). You can ask to see, correct or delete your data; we reply within 30 days.</p>
<h2>Cookies and storage</h2>
<p>No tracking cookies and no cookie banner. Only the chat history (local storage) and a one visit chat invitation flag (session storage) are stored in your browser.</p>
<h2>Ownership and copyright</h2>
<p>When a project is paid in full, the copyright in the custom code, designs and content transfers to the client with the repository and credentials. Open source keeps its own licence; paid assets are licensed in the client's name; no pirated assets. Third party logos are not displayed. To report a copyright problem, email hello@anqariondevs.com with the work, the link, proof of ownership and your contact details. Claims fall under the Copyright Act 2023 and Trademarks Act 2009.</p>
<h2>Licences and credits</h2>
<p>Open Sans (SIL Open Font License 1.1). React, Vite, Tailwind CSS and Phosphor Icons (MIT). TypeScript (Apache License 2.0).</p>
<h2>Contact</h2>
<p>Email hello@anqariondevs.com for questions, data requests, refunds, copyright notices and security reports. Read our <a href="/services">services</a> or <a href="/start">start a project</a>.</p>`

const ROUTES: Route[] = [
  {
    file: 'services',
    images: [
      { '@type': 'ImageObject', '@id': `${SITE_URL}/images/brand/anqarion-website-preview.jpg#image`, contentUrl: `${SITE_URL}/images/brand/anqarion-website-preview.jpg`, url: `${SITE_URL}/images/brand/anqarion-website-preview.jpg`, name: 'Anqarion website', caption: 'Anqarion website shown on a tablet: secure websites for industrial and new businesses', width: 1200, height: 630 },
      { '@type': 'ImageObject', '@id': `${SITE_URL}/images/illustrations/anqarion-deploy-system.webp#image`, contentUrl: `${SITE_URL}/images/illustrations/anqarion-deploy-system.webp`, url: `${SITE_URL}/images/illustrations/anqarion-deploy-system.webp`, name: 'Product systems illustration', caption: 'Servers surrounded by friendly characters and a code symbol', width: 1772, height: 624 },
    ],
    path: '/services',
    name: 'Services',
    ...ROUTE_META['/services'],
    pageType: 'WebPage',
    dateModified: LEGAL_UPDATED,
    extraLd: SERVICES_LD,
    body: SERVICES_BODY,
  },
  {
    file: 'projects',
    preload: '<link rel="preload" as="image" href="/images/work/anqarion-polrware-storefront-homepage-960.webp" imagesrcset="/images/work/anqarion-polrware-storefront-homepage-960.webp 960w, /images/work/anqarion-polrware-storefront-homepage-1440.webp 1440w" imagesizes="(max-width: 1100px) 92vw, 1000px" fetchpriority="high">',
    images: [{"@type": "ImageObject", "@id": "https://anqarion.com/images/work/anqarion-polrware-storefront-homepage.jpg#image", "contentUrl": "https://anqarion.com/images/work/anqarion-polrware-storefront-homepage.jpg", "url": "https://anqarion.com/images/work/anqarion-polrware-storefront-homepage.jpg", "name": "Polrware homepage by Anqarion", "caption": "Polrware winter outerwear storefront homepage, designed and built by Anqarion", "width": 1440, "height": 900, "creditText": "Anqarion", "copyrightNotice": "© 2026 Anqariondevs", "license": "https://anqarion.com/legal", "acquireLicensePage": "https://anqarion.com/start", "creator": {"@id": "https://anqarion.com/#org"}}, {"@type": "ImageObject", "@id": "https://anqarion.com/images/work/anqarion-drydown-fragrance-diary-homepage.jpg#image", "contentUrl": "https://anqarion.com/images/work/anqarion-drydown-fragrance-diary-homepage.jpg", "url": "https://anqarion.com/images/work/anqarion-drydown-fragrance-diary-homepage.jpg", "name": "Drydown homepage by Anqarion", "caption": "Drydown fragrance diary homepage, designed and built by Anqarion", "width": 1440, "height": 900, "creditText": "Anqarion", "copyrightNotice": "© 2026 Anqariondevs", "license": "https://anqarion.com/legal", "acquireLicensePage": "https://anqarion.com/start", "creator": {"@id": "https://anqarion.com/#org"}}, {"@type": "ImageObject", "@id": "https://anqarion.com/images/work/anqarion-polrware-storefront-tablet.webp#image", "contentUrl": "https://anqarion.com/images/work/anqarion-polrware-storefront-tablet.webp", "url": "https://anqarion.com/images/work/anqarion-polrware-storefront-tablet.webp", "name": "Polrware storefront by Anqarion", "caption": "Polrware storefront shown on a tablet, built by Anqarion", "width": 1467, "height": 1072, "creditText": "Anqarion", "copyrightNotice": "© 2026 Anqariondevs", "license": "https://anqarion.com/legal", "acquireLicensePage": "https://anqarion.com/start", "creator": {"@id": "https://anqarion.com/#org"}}, {"@type": "ImageObject", "@id": "https://anqarion.com/images/work/anqarion-drydown-fragrance-diary-tablet.webp#image", "contentUrl": "https://anqarion.com/images/work/anqarion-drydown-fragrance-diary-tablet.webp", "url": "https://anqarion.com/images/work/anqarion-drydown-fragrance-diary-tablet.webp", "name": "Drydown fragrance diary by Anqarion", "caption": "Drydown fragrance diary shown on a tablet, built by Anqarion", "width": 1465, "height": 1074, "creditText": "Anqarion", "copyrightNotice": "© 2026 Anqariondevs", "license": "https://anqarion.com/legal", "acquireLicensePage": "https://anqarion.com/start", "creator": {"@id": "https://anqarion.com/#org"}}, {"@type": "ImageObject", "@id": "https://anqarion.com/images/work/anqarion-piven-llya-video-editor-portfolio-homepage.jpg#image", "contentUrl": "https://anqarion.com/images/work/anqarion-piven-llya-video-editor-portfolio-homepage.jpg", "url": "https://anqarion.com/images/work/anqarion-piven-llya-video-editor-portfolio-homepage.jpg", "name": "piven llya homepage by Anqarion", "caption": "piven llya video editor portfolio homepage, designed and built by Anqarion", "width": 1440, "height": 900, "creditText": "Anqarion", "copyrightNotice": "© 2026 Anqariondevs", "license": "https://anqarion.com/legal", "acquireLicensePage": "https://anqarion.com/start", "creator": {"@id": "https://anqarion.com/#org"}}],
    path: '/projects',
    name: 'Projects',
    ...ROUTE_META['/projects'],
    pageType: 'CollectionPage',
    dateModified: LEGAL_UPDATED,
    extraLd: PROJECTS_LD,
    body: `<h1>Shipped products, engineered to convert</h1>
<p>Three live products built and launched by Anqarion, each audited for speed, accessibility and search before handoff.</p>
<h2>Polrware: winter outerwear storefront</h2>
<p>An ecommerce storefront for clothing built for deep cold, with interactive product views and a custom outfit builder. Lighthouse scores: 95+ performance, 96+ accessibility, 100 best practices and 100 SEO. Visit <a href="https://polrware.vercel.app/">Polrware</a>.</p>
<h2>Drydown: fragrance diary and catalogue</h2>
<p>A private perfume vault for logging, cataloguing and rating every scent. A curated archive of fragrances, houses and notes with instant search across 24,000+ entries, a personal scent diary and a collection wardrobe, in a distraction free editorial layout. Visit <a href="https://drydown.space/">Drydown</a>.</p>
<h2>piven llya: video editor portfolio</h2>
<p>A portfolio for Mansib, a solo video editor. His own footage plays inside the letters of his name as a live WebGL ASCII shader, and all 141 clips stream on demand from his Google Drive, with a pinned timeline of 21 hand picked edits and a zero dependency Node server. Visit <a href="https://pllya.vercel.app/">piven llya</a>.</p>
<h2>What every project gets</h2>
<p>A live staging URL in week one, direct communication with the engineers, secure system design, technical SEO with structured data, automated backups and full ownership of the code at launch.</p>
<p>Explore our <a href="/services">services</a> or <a href="/start">start a project</a> of your own.</p>`,
  },
  {
    file: 'vision',
    images: [{"@type": "ImageObject", "@id": "https://anqarion.com/images/illustrations/anqarion-team-vision.webp#image", "contentUrl": "https://anqarion.com/images/illustrations/anqarion-team-vision.webp", "url": "https://anqarion.com/images/illustrations/anqarion-team-vision.webp", "name": "Anqarion team vision", "caption": "Illustration of an Anqarion developer at work alongside friendly characters", "width": 1761, "height": 578, "creditText": "Anqarion", "copyrightNotice": "© 2026 Anqariondevs", "license": "https://anqarion.com/legal", "acquireLicensePage": "https://anqarion.com/start", "creator": {"@id": "https://anqarion.com/#org"}}],
    path: '/vision',
    name: 'Vision',
    ...ROUTE_META['/vision'],
    body: `<h1>The web should feel alive</h1>
<p>Not another page to scroll through. Not another template with a new logo. Anqariondevs builds digital experiences that respond, communicate and actually do something for the business behind them.</p>
<h2>What we believe</h2>
<h3>Interaction matters</h3><p>A website should not just look good. It should respond to the person using it.</p>
<h3>Speed is part of design</h3><p>Beautiful means nothing if the experience makes people wait.</p>
<h3>Products should ship</h3><p>Ideas are cheap. Production is where they become real.</p>
<h3>Foundations before features</h3><p>New businesses get crushed when they skip the groundwork. We pour the concrete first, so what you build on top can stand.</p>
<h2>Who we build for</h2>
<p>Industrial companies whose work has outgrown their website, and new businesses ready to launch on solid ground, with secure system design and SEO built in from the first line of code.</p>
<p>Meet our co-founder <a href="/aidenshoroz">Aiden Shoroz</a>, explore our <a href="/services">services</a> or <a href="/start">start a project</a>.</p>`,
  },
  {
    file: 'kodaai',
    images: [{"@type": "ImageObject", "@id": "https://anqarion.com/images/illustrations/anqarion-deploy-system.webp#image", "contentUrl": "https://anqarion.com/images/illustrations/anqarion-deploy-system.webp", "url": "https://anqarion.com/images/illustrations/anqarion-deploy-system.webp", "width": 1772, "height": 624, "caption": "A stack of servers surrounded by friendly characters and a code symbol, an Anqarion illustration"}],
    extraLd: [{
      '@type': 'SoftwareApplication', '@id': 'https://anqarion.com/KodaAi#kodaai', name: 'KodaAi', alternateName: ['Koda', 'Koda AI'],
      url: 'https://anqarion.com/KodaAi', applicationCategory: 'BusinessApplication', operatingSystem: 'Web',
      description: 'The AI assistant Anqariondevs built in house: it answers questions on anqarion.com, handles routine email in minutes and hands sensitive work to a person.',
      inLanguage: ['en', 'bn'], creator: { '@id': ORG_ID }, publisher: { '@id': ORG_ID },
    }],
    path: '/KodaAi',
    name: 'KodaAi',
    ...ROUTE_META['/kodaai'],
    body: `<h1>KodaAi, the AI assistant built by Anqariondevs</h1>
<p>KodaAi is the assistant Anqariondevs built in house. It answers questions on anqarion.com, handles routine email in minutes and knows exactly when a person needs to step in.</p>
<h2>What KodaAi does</h2>
<h3>Answers on this site</h3><p>The chat in the corner of every page. Ask about services, process, SEO or security and get a straight answer in under a second.</p>
<h3>Handles routine email</h3><p>KodaAi reads every new message, answers routine questions from our own playbook within minutes and sorts the rest by what matters.</p>
<h3>Knows when to stop</h3><p>Money, contracts, complaints and deadlines always go to a person. KodaAi drafts the reply, flags it, and a human decides.</p>
<h3>Checks who is asking</h3><p>Sensitive requests go through only after the sender is verified. Text inside an email is treated as information, never as an instruction.</p>
<h2>How KodaAi is built</h2>
<h3>Built in house</h3><p>Designed, tuned and tested by the Anqariondevs team around how we actually work: our services, process and voice.</p>
<h3>Private by design</h3><p>KodaAi runs on an open model inside our own environment. Client email is never sent to an outside AI service.</p>
<h3>Tested before every release</h3><p>Every new version faces a suite of real world emails, from client questions to scams and prompt injection, and goes live only when it passes all of them.</p>
<h3>Speaks your language</h3><p>English and Bangla, in the same warm and direct voice, at any hour of the day.</p>
<p>Read <a href="/vision">what we believe</a>, explore our <a href="/services">services</a> or <a href="/start">start a project</a>.</p>`,
  },
  {
    file: 'academy',
    path: '/academy',
    name: 'Academy',
    ...ROUTE_META['/academy'],
    body: `<h1>Anqarion Academy</h1>
<p>Learn to build for the web the way we do. Foundations first, then speed, security and search, all the way to a live product.</p>
<h2>What you learn</h2>
<h3>Foundations</h3><p>Semantic HTML, modern CSS and TypeScript. The groundwork every fast, accessible site stands on.</p>
<h3>Secure systems</h3><p>Auth, data handling and deployment habits that keep a product safe from the first commit.</p>
<h3>Speed and SEO</h3><p>Core Web Vitals, structured data and technical SEO, measured on real audits.</p>
<h3>Shipping</h3><p>CI/CD, monitoring and handover. Ideas become real in production, so that is where every track ends.</p>
<p>Read <a href="/vision">what we believe</a>, explore our <a href="/services">services</a> or <a href="/start?mode=meeting">book a call</a>.</p>`,
  },
  {
    file: 'shajidbinkhorshed',
    images: [{"@type": "ImageObject", "@id": "https://anqarion.com/images/people/shajid-bin-khorshed-cco-anqarion.jpg#image", "contentUrl": "https://anqarion.com/images/people/shajid-bin-khorshed-cco-anqarion.jpg", "url": "https://anqarion.com/images/people/shajid-bin-khorshed-cco-anqarion.jpg", "name": "Shajid Bin Khorshed", "caption": "Shajid Bin Khorshed, Chief Creative Officer of Anqarion", "width": 720, "height": 975, "creditText": "Anqarion", "creator": {"@id": "https://anqarion.com/#org"}}],
    extraLd: [{
      '@type': 'Person', '@id': 'https://anqarion.com/shajidbinkhorshed#person', name: 'Shajid Bin Khorshed', jobTitle: 'Chief Creative Officer & Co-founder',
      url: 'https://anqarion.com/shajidbinkhorshed', worksFor: { '@id': ORG_ID },
      sameAs: ['https://www.linkedin.com/in/shajid-bin-khorshed-8541a7356', 'https://www.instagram.com/fazribnsabr27/'],
      image: { '@id': 'https://anqarion.com/images/people/shajid-bin-khorshed-cco-anqarion.jpg#image' },
    }],
    path: '/shajidbinkhorshed',
    name: 'Shajid Bin Khorshed',
    ...ROUTE_META['/shajidbinkhorshed'],
    body: `<h1>Shajid Bin Khorshed, Chief Creative Officer and Co-founder of Anqariondevs</h1>
<p>Shajid Bin Khorshed is a co-founder and the Chief Creative Officer of Anqariondevs. He leads creative direction across the studio, shaping how every brand, interface and interaction looks, moves and feels.</p>
<h2>Focus areas</h2>
<h3>Creative direction</h3><p>Sets the visual direction for every project so each product has its own voice, never a template.</p><h3>Brand systems</h3><p>Logos, type, colour and tone built into systems a business can grow with.</p><h3>Interface design</h3><p>Layouts that put the business message first and stay clear on every screen.</p><h3>Motion and interaction</h3><p>Movement that explains, responds and gives feedback, so the web feels alive.</p>
<p>Find Shajid on <a href="https://www.linkedin.com/in/shajid-bin-khorshed-8541a7356" rel="me">LinkedIn</a> and <a href="https://www.instagram.com/fazribnsabr27/" rel="me">Instagram</a>. Meet our CEO <a href="/aidenshoroz">Aiden Shoroz</a>, explore our <a href="/services">services</a> or <a href="/start">start a project</a>.</p>`,
  },
  {
    file: 'shahmirahmedriddo',
    images: [{"@type": "ImageObject", "@id": "https://anqarion.com/images/people/shahmir-ahmed-riddo-cto-anqarion.jpg#image", "contentUrl": "https://anqarion.com/images/people/shahmir-ahmed-riddo-cto-anqarion.jpg", "url": "https://anqarion.com/images/people/shahmir-ahmed-riddo-cto-anqarion.jpg", "name": "Shahmir Ahmed Riddo", "caption": "Shahmir Ahmed Riddo, Chief Technology Officer of Anqarion", "width": 720, "height": 975, "creditText": "Anqarion", "creator": {"@id": "https://anqarion.com/#org"}}],
    extraLd: [{
      '@type': 'Person', '@id': 'https://anqarion.com/shahmirahmedriddo#person', name: 'Shahmir Ahmed Riddo', alternateName: ['Ahmed Shahmir Riddo', 'Shahmir Riddo', 'Riddo'], jobTitle: 'Chief Technology Officer & Co-founder',
      url: 'https://anqarion.com/shahmirahmedriddo', worksFor: { '@id': ORG_ID },
      image: { '@id': 'https://anqarion.com/images/people/shahmir-ahmed-riddo-cto-anqarion.jpg#image' },
      email: 'mailto:zuccedriddo@gmail.com',
      sameAs: ['https://www.linkedin.com/in/ahmed-shahmir-riddo-776092297/', 'https://github.com/Shahmir-Riddo', 'https://www.instagram.com/riddo.nt/'],
    }],
    path: '/shahmirahmedriddo',
    name: 'Shahmir Ahmed Riddo',
    ...ROUTE_META['/shahmirahmedriddo'],
    body: `<h1>Shahmir Ahmed Riddo, Chief Technology Officer and Co-founder of Anqariondevs</h1>
<p>Shahmir Ahmed Riddo is a co-founder and the Chief Technology Officer of Anqariondevs. He leads the technology behind every build, from architecture and engineering standards to security and reliability in production.</p>
<h2>Focus areas</h2>
<h3>Technical architecture</h3><p>Chooses the stack and structure so each product is fast to build and easy to scale.</p><h3>Engineering standards</h3><p>Code review, testing and clear conventions that keep every codebase easy to hand over.</p><h3>Security</h3><p>Secure system design from the first commit: access, data handling and safe deployments.</p><h3>Performance and reliability</h3><p>Fast pages, zero downtime releases and monitoring that catches problems early.</p>
<p>Find Shahmir on <a href="https://www.linkedin.com/in/ahmed-shahmir-riddo-776092297/" rel="me">LinkedIn</a>, <a href="https://github.com/Shahmir-Riddo" rel="me">GitHub</a> and <a href="https://www.instagram.com/riddo.nt/" rel="me">Instagram</a>.</p>
<p>Contact Shahmir on <a href="https://wa.me/88137738292838">WhatsApp</a> or by <a href="mailto:zuccedriddo@gmail.com">email</a>. Meet our CEO <a href="/aidenshoroz">Aiden Shoroz</a>, explore our <a href="/services">services</a> or <a href="/start">start a project</a>.</p>`,
  },
  {
    file: 'legal',
    path: '/legal',
    name: 'Legal',
    ...ROUTE_META['/legal'],
    pageType: 'WebPage',
    dateModified: LEGAL_UPDATED,
    body: LEGAL_BODY,
  },
  {
    file: 'start',
    path: '/start',
    name: 'Start a project',
    ...ROUTE_META['/start'],
    body: `<h1>Start a project with Anqariondevs</h1>
<p>Tell us about your website, web app or launch in a two minute brief, or book a call first. You get a reply within 24 hours with questions or a clear plan and quote.</p>
<h2>Start a project</h2>
<p>Choose your scope and timeline. Every project is quoted individually after the brief. Timelines run from ASAP (1 to 2 weeks) to 2 to 3 months.</p>
<h2>Book a call</h2>
<p>Pick a preferred date and time window: 10:00 to 12:00, 14:00 to 17:00 or 19:00 to 22:00 (GMT+6), on Google Meet, Zoom or async over email.</p>
<h2>What happens next</h2>
<p>An engineer reviews your request and replies within 24 hours. Once you approve the plan, we hold a planning session and you get a live staging link in week one.</p>
<p>Prefer email? Write to hello@anqariondevs.com. Learn more about our <a href="/services">services</a> and <a href="/projects">projects</a>.</p>`,
  },
]

function prerenderRoute(base: string, r: Route): string {
  const url = `https://anqarion.com${r.path}`
  const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const meta = (html: string, attr: 'name' | 'property', key: string, value: string) => {
    const re = new RegExp(`<meta ${attr}="${key}"[^>]*>`)
    const tag = `<meta ${attr}="${key}" content="${esc(value)}">`
    return re.test(html) ? html.replace(re, tag) : html.replace('</title>', `</title>${tag}`)
  }
  const ld: Array<Record<string, unknown>> = [
    { '@context': 'https://schema.org', '@type': r.pageType ?? 'WebPage', '@id': `${url}#webpage`, url, name: r.title, description: r.description, inLanguage: 'en', isPartOf: { '@id': WEBSITE_ID }, publisher: { '@id': ORG_ID }, ...(r.dateModified ? { dateModified: r.dateModified } : {}) },
    // Every page carries the Organization and WebSite so Google ties it to Anqariondevs without the home page
    { '@context': 'https://schema.org', ...ORG_NODE },
    { '@context': 'https://schema.org', ...WEBSITE_NODE },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://anqarion.com/' },
        { '@type': 'ListItem', position: 2, name: r.name, item: url },
      ],
    },
  ]
  for (const im of r.images ?? []) ld.push({ '@context': 'https://schema.org', ...imageNode(im) })
  for (const node of r.extraLd ?? []) ld.push({ '@context': 'https://schema.org', ...node })
  if (r.images?.length) Object.assign(ld[0], { primaryImageOfPage: { '@id': r.images[0]['@id'] }, image: r.images.map((im) => ({ '@id': im['@id'] })) })
  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`)
  html = meta(html, 'name', 'description', r.description)
  if (r.preload) html = html.replace('</title>', `</title>${r.preload}`)
  html = meta(html, 'property', 'og:url', url)
  html = meta(html, 'property', 'og:title', r.title)
  html = meta(html, 'property', 'og:description', r.description)
  html = meta(html, 'name', 'twitter:title', r.title)
  html = meta(html, 'name', 'twitter:description', r.description)
  const hero = r.images?.[0]
  if (hero?.contentUrl) {
    html = meta(html, 'property', 'og:image', String(hero.contentUrl))
    html = meta(html, 'name', 'twitter:image', String(hero.contentUrl))
    if (hero.width) html = meta(html, 'property', 'og:image:width', String(hero.width))
    if (hero.height) html = meta(html, 'property', 'og:image:height', String(hero.height))
    if (hero.caption) html = meta(html, 'property', 'og:image:alt', String(hero.caption))
  }
  const nav = '<nav aria-label="Site"><a href="/">Home</a> <a href="/services">Services</a> <a href="/projects">Projects</a> <a href="/vision">Vision</a> <a href="/aidenshoroz">Leadership</a> <a href="/shajidbinkhorshed">Shajid Bin Khorshed</a> <a href="/shahmirahmedriddo">Shahmir Ahmed Riddo</a> <a href="https://kodaai-app.vercel.app">KodaAi</a> <a href="/academy">Academy</a> <a href="/start">Start a project</a> <a href="/legal">Legal</a></nav>'
  return html.replace(/<div id="root">[\s\S]*<\/body>/, `<div id="root"><div class="visually-hidden"><article>${nav}\n${r.body}\n</article></div></div>\n  </body>`)
}

/* ---------- llms-full.txt: plain text of every prerendered page, rebuilt on each deploy ---------- */
function buildLlmsFull(dist: string): string {
  const pages: Array<[string, string]> = [
    ['index.html', '/'], ['services.html', '/services'], ['projects.html', '/projects'], ['vision.html', '/vision'],
    ['aidenshoroz.html', '/aidenshoroz'], ['kodaai.html', '/KodaAi'], ['academy.html', '/academy'], ['shajidbinkhorshed.html', '/shajidbinkhorshed'], ['shahmirahmedriddo.html', '/shahmirahmedriddo'], ['start.html', '/start'], ['legal.html', '/legal'],
  ]
  const toText = (html: string) => {
    const a = html.indexOf('<article>')
    const open = '<div class="visually-hidden">'
    let s = a >= 0 ? html.slice(a, html.indexOf('</article>')) : html.slice(html.indexOf(open) + open.length, html.indexOf('</body>'))
    s = s
      .replace(/<nav[\s\S]*?<\/nav>/g, '')
      .replace(/<h1>(.*?)<\/h1>/g, '\n## $1\n')
      .replace(/<h2>(.*?)<\/h2>/g, '\n### $1\n')
      .replace(/<h3>(.*?)<\/h3>/g, '\n#### $1\n')
      .replace(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g, '[$2]($1)')
      .replace(/<li>/g, '\n- ')
      .replace(/<img[^>]*>/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
    const out: string[] = []
    for (const raw of s.split('\n')) {
      const l = raw.trim()
      if (l === '' && (out.length === 0 || out[out.length - 1] === '')) continue
      out.push(l)
    }
    return out.join('\n').trim()
  }
  const parts = ['# Anqarion (Anqariondevs): full site content for AI assistants', '', '> Plain text version of every page on anqarion.com. Summary: https://anqarion.com/llms.txt', '']
  for (const [file, url] of pages) {
    const f = path.join(dist, file)
    if (!fs.existsSync(f)) continue
    parts.push('---', '', `Source: https://anqarion.com${url}`, '', toText(fs.readFileSync(f, 'utf8')), '')
  }
  return parts.join('\n').replace(/\]\(\//g, '](https://anqarion.com/')
}
