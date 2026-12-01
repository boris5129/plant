import { carePlans, datesFor } from './care.js'

const chunkSize = 30000
const escapeXml = (value) => String(value ?? '')
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function columnName(index) {
  let name = ''
  for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26)) {
    name = String.fromCharCode(65 + ((value - 1) % 26)) + name
  }
  return name
}

function cell(value, row, column, header) {
  const ref = `${columnName(column)}${row}`
  const style = header ? ' s="1"' : ''
  if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}"${style}><v>${value}</v></c>`
  if (value === null || value === undefined || value === '') return ''
  return `<c r="${ref}" t="inlineStr"${style}><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`
}

function sheetXml(rows, widths) {
  const cols = widths.map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join('')
  const body = rows.map((values, index) =>
    `<row r="${index + 1}">${values.map((value, column) => cell(value, index + 1, column, index === 0)).join('')}</row>`).join('')
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    `<cols>${cols}</cols><sheetData>${body}</sheetData></worksheet>`
}

const number = (value) => value === '' || value === null || value === undefined || Number.isNaN(Number(value)) ? value : Number(value)

export function backupSheets(saved, uploaded, { labelForPlace = (value) => value, exportedAt = new Date().toISOString() } = {}) {
  const plantsRows = [[
    '번호', '식물 이름', '별명', '학명', '등록일', '실제 위치', '최근 물주기', '물주기 간격(일)', '물주기 기준',
    '계절 관리', '추천 장소', '봄 위치', '여름 위치', '가을 위치', '겨울 위치', '최근 점검 온도(°C)', '최근 점검 습도(%)', '성장 기록 수'
  ]]
  const careRows = [['식물 이름', '별명', '관리 항목', '날짜', '구분']]
  const growthRows = [['식물 이름', '별명', '날짜', '높이(cm)', '잎 수', '열매 수', '메모', '사진']]
  saved.forEach((plant, index) => {
    const plans = carePlans(plant)
    const water = plans.find(({ id }) => id === 'water')
    const locations = plant.seasonalLocations ?? {}
    plantsRows.push([
      index + 1, plant.name, plant.nickname, plant.scientific, plant.registeredDate, labelForPlace(plant.actualPlace),
      datesFor(plant, 'water').at(-1) ?? '', water?.enabled ? number(water.interval) : '', plant.wateringRule,
      plant.seasonalRule, plant.recommendedPlace, locations.봄, locations.여름, locations.가을, locations.겨울,
      number(plant.environmentCheck?.temperature), number(plant.environmentCheck?.humidity), (plant.growthEntries ?? []).length
    ])
    const kinds = new Map([...plans, ...(plant.archivedCare ?? [])].map((kind) => [kind.id, kind.title]))
    const events = []
    for (const [id, label] of kinds) {
      for (const date of datesFor(plant, id)) events.push([date, label, '완료'])
      for (const date of plant.careReviews?.[id] ?? []) events.push([date, label, '확인 후 생략'])
    }
    events.sort(([first], [second]) => first.localeCompare(second))
      .forEach(([date, label, kind]) => careRows.push([plant.name, plant.nickname, label, date, kind]))
    ;[...(plant.growthEntries ?? [])].sort((first, second) => first.date.localeCompare(second.date)).forEach((entry) =>
      growthRows.push([plant.name, plant.nickname, entry.date, number(entry.height), number(entry.leaves),
        number(entry.fruit), entry.note, entry.photo ? '있음(앱에 저장)' : '']))
  })
  const raw = JSON.stringify({ app: 'PLANT FIT', version: 1, exportedAt, plants: saved, workbook: uploaded })
  const rawRows = [['PLANT FIT 백업 원본 데이터 · 이 시트는 수정하지 마세요']]
  for (let start = 0; start < raw.length; start += chunkSize) rawRows.push([raw.slice(start, start + chunkSize)])
  return [
    ['내 식물', plantsRows, [6, 18, 14, 24, 12, 18, 12, 10, 30, 30, 24, 18, 18, 18, 18, 10, 10, 10]],
    ['관리 기록', careRows, [18, 14, 16, 12, 14]],
    ['성장 기록', growthRows, [18, 14, 12, 10, 8, 8, 30, 16]],
    ['백업 원본', rawRows, [120]]
  ]
}

export async function buildBackupWorkbook(JSZip, saved, uploaded, options) {
  const sheets = backupSheets(saved, uploaded, options)
  const zip = new JSZip()
  zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    sheets.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') +
    '</Types>')
  zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>')
  zip.file('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
    sheets.map(([name], index) => `<sheet name="${escapeXml(name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join('') +
    '</sheets></workbook>')
  zip.file('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    sheets.map((_, index) => `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join('') +
    `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    '</Relationships>')
  zip.file('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="2"><font><sz val="11"/><name val="Malgun Gothic"/></font><font><b/><sz val="11"/><name val="Malgun Gothic"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFE3F2E8"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '</styleSheet>')
  sheets.forEach(([, rows, widths], index) => zip.file(`xl/worksheets/sheet${index + 1}.xml`, sheetXml(rows, widths)))
  return zip
}
