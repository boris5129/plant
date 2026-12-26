import { readFile, writeFile } from 'node:fs/promises'

const source = (name) => readFile(new URL(name, import.meta.url), 'utf8')
const modules = ['app.js', 'original-data.js', 'catalog.js', 'plant-climate.js', 'indoor-reference.js', 'workbook.js', 'backup.js', 'photos.js', 'growth.js', 'care.js', 'beginner.js', 'extras.js', 'insights.js', 'pests.js', 'weather.js', 'more-plants.js', 'plant-traits.js', 'roots.js']
const imports = Object.fromEntries(await Promise.all(modules.map(async (name) => {
  const code = (await source(name)).replace(/(from\s+['"])\.\/([\w.-]+\.js)(['"])/g, (_, start, dependency, end) => {
    if (!modules.includes(dependency)) throw new Error(`Include ${dependency} in the standalone build`)
    return `${start}plant-fit/${dependency}${end}`
  })
  return [`plant-fit/${name}`, `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`]
})))
const css = await source('style.css')
const zip = (await source('jszip.min.js')).replace(/<\/script/gi, '<\\/script')
const qr = (await source('qrcode.js')).replace(/<\/script/gi, '<\\/script')
const license = (await source('JSZip-LICENSE.markdown')).replace(/-->/g, '-- >')
const workbook = await readFile(new URL('plant-fit-template.xlsx', import.meta.url))
const embeddedWorkbook = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${workbook.toString('base64')}`
const html = (await source('index.html'))
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>\n${css}\n</style>`)
  .replace('<script defer src="./jszip.min.js"></script>', () => `<!--\n${license}\n-->\n<script>\n${zip}\n</script>`)
  .replace('<script defer src="./qrcode.js"></script>', () => `<script>\n${qr}\n</script>`)
  .replace('<script type="module" src="./app.js"></script>', () =>
    `<script type="importmap">${JSON.stringify({ imports })}</script>\n  <script type="module">import 'plant-fit/app.js'</script>`)
  .replace('href="./plant-fit-template.xlsx"', () => `href="${embeddedWorkbook}"`)

await writeFile(new URL('../PlantFit.html', import.meta.url), html)
