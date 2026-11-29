import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const directory = path.dirname(fileURLToPath(import.meta.url))
const output = path.resolve(directory, '..', 'PlantFit.html')
const read = (name) => fs.readFile(path.join(directory, name), 'utf8')

function moduleBlock(name, source, imports = [], exports = []) {
  let body = source
  for (const [pattern, replacement] of imports) body = body.replace(pattern, replacement)
  body = body.replace(/^export (const|async function|function) /gm, '$1 ')
  body = body.replace(/^export \{[^}]+\}\s*$/gm, '')
  body = body.replace(/^export default /m, 'const defaultExport = ')
  const returned = exports.length ? `\nreturn { ${exports.join(', ')} }` : ''
  return `modules[${JSON.stringify(name)}] = (() => {\n${body.trim()}\n${returned}\n})()`
}

const [html, css, zip] = await Promise.all([read('index.html'), read('style.css'), read('jszip.min.js')])
const source = Object.fromEntries(await Promise.all([
  'original-data.js', 'plant-climate.js', 'catalog.js', 'photos.js', 'care.js', 'workbook.js', 'growth.js', 'app.js'
].map(async (name) => [name, await read(name)])))

const blocks = [
  moduleBlock('original-data', source['original-data.js'], [], ['default: defaultExport']),
  moduleBlock('plant-climate', source['plant-climate.js'], [], ['extraPlants', 'climateFor', 'climateSource']),
  moduleBlock('catalog', source['catalog.js'], [[/^import \{ extraPlants, climateFor \} from '\.\/plant-climate\.js'\s*/m, "const { extraPlants, climateFor } = modules['plant-climate']\n"]], ['corePlants', 'plants', 'types', 'originalGroup', 'seasonalCare', 'careFor', 'recommendationFor']),
  moduleBlock('photos', source['photos.js'], [], ['readPhoto', 'savePhoto', 'deletePhoto']),
  moduleBlock('care', source['care.js'], [], ['basicCare', 'carePlans', 'datesFor', 'nextCareDate', 'setCompletion']),
  moduleBlock('workbook', source['workbook.js'], [], ['readPlantWorkbook']),
  moduleBlock('growth', source['growth.js'], [
    [/^import \{ readPhoto, savePhoto, deletePhoto \} from '\.\/photos\.js'\s*/m, "const { readPhoto, savePhoto, deletePhoto } = modules['photos']\n"],
    [/^import \{ datesFor as routineDates \} from '\.\/care\.js'\s*/m, "const { datesFor: routineDates } = modules['care']\n"]
  ], ['growthPhotoId', 'metric', 'showDashboardTrend', 'showGrowth']),
  moduleBlock('app', source['app.js'], [
    [/^import data from '\.\/original-data\.js'\s*/m, "const { default: data } = modules['original-data']\n"],
    [/^import \{ corePlants, plants, types, originalGroup, seasonalCare, careFor, recommendationFor \} from '\.\/catalog\.js'\s*/m, "const { corePlants, plants, types, originalGroup, seasonalCare, careFor, recommendationFor } = modules['catalog']\n"],
    [/^import \{ extraPlants, climateFor, climateSource \} from '\.\/plant-climate\.js'\s*/m, "const { extraPlants, climateFor, climateSource } = modules['plant-climate']\n"],
    [/^import \{ readPlantWorkbook \} from '\.\/workbook\.js'\s*/m, "const { readPlantWorkbook } = modules['workbook']\n"],
    [/^import \{ readPhoto, savePhoto, deletePhoto \} from '\.\/photos\.js'\s*/m, "const { readPhoto, savePhoto, deletePhoto } = modules['photos']\n"],
    [/^import \{ growthPhotoId, metric, showDashboardTrend, showGrowth \} from '\.\/growth\.js'\s*/m, "const { growthPhotoId, metric, showDashboardTrend, showGrowth } = modules['growth']\n"],
    [/^import \{ basicCare, carePlans, datesFor as routineDates, nextCareDate, setCompletion \} from '\.\/care\.js'\s*/m, "const { basicCare, carePlans, datesFor: routineDates, nextCareDate, setCompletion } = modules['care']\n"]
  ])
]

const bundle = `(() => {\n'use strict'\nconst modules = Object.create(null)\n${blocks.join('\n\n')}\n})()`
const inline = html
  .replace('<link rel="stylesheet" href="./style.css">', `<style>\n${css}\n</style>`)
  .replace('<script defer src="./jszip.min.js"></script>', `<script>\n${zip}\n</script>`)
  .replace('<script type="module" src="./app.js"></script>', `<script>\nwindow.addEventListener('DOMContentLoaded', () => ${bundle})\n</script>`)

await fs.writeFile(output, inline, 'utf8')
console.log(`Wrote ${output}`)
