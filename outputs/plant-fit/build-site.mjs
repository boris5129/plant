// Builds the installable web version (PWA) for GitHub Pages into ../../site.
// It starts from the same single-file PlantFit.html that build-html.mjs makes,
// so the double-click PC file stays unchanged and only the web copy gets the
// manifest, icons and offline service worker.
import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'

const here = (name) => new URL(name, import.meta.url)
const out = new URL('../../site/', import.meta.url)
const html = await readFile(here('../PlantFit.html'), 'utf8')
const build = createHash('sha256').update(html).digest('hex').slice(0, 12)

const head = `
  <link rel="manifest" href="./manifest.webmanifest">
  <meta name="theme-color" content="#12613c">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="PLANT FIT">
  <link rel="icon" type="image/png" sizes="192x192" href="./icons/icon-192.png">
  <link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">
  <script>if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))</script>
`
if (!html.includes('</head>')) throw new Error('PlantFit.html has no </head>')
const page = html.replace('</head>', () => `${head}</head>`)

await rm(out, { recursive: true, force: true })
await mkdir(new URL('icons/', out), { recursive: true })
await writeFile(new URL('index.html', out), page)
await writeFile(new URL('sw.js', out), (await readFile(here('pwa/sw.js'), 'utf8')).replace('__BUILD__', build))
await copyFile(here('pwa/manifest.webmanifest'), new URL('manifest.webmanifest', out))
for (const icon of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'icon.svg']) {
  await copyFile(here(`pwa/${icon}`), new URL(`icons/${icon}`, out))
}
await writeFile(new URL('.nojekyll', out), '')
console.log(`site/ built (cache ${build})`)
