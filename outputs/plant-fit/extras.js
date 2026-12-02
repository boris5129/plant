// 분갈이·비료 시기, 휴가 모드, 식물 일기 배지, 구매 가이드, QR 라벨 주소.
import { climateFor } from './plant-climate.js'
import { datesFor } from './care.js'
import { firstMonthSteps } from './beginner.js'

const DAY = 86_400_000
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)
export function addDays(date, days) {
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}
const monthOf = (date) => Number(String(date).slice(5, 7))
const monthList = (months) => `${months[0]}~${months.at(-1)}월`

// 기후 유형별 분갈이 적기와 비료 주는 시기(월). 보수적인 가정 재배 기준입니다.
const timing = {
  succulent: { repot: [3, 4, 5], feed: [4, 5, 6, 7, 8, 9], feedEvery: 60, feedText: '성장기에 두세 달에 한 번, 다육식물용 비료를 묽게 주세요.' },
  epiphyticCactus: { repot: [3, 4, 5], feed: [4, 5, 6, 7, 8], feedEvery: 30, feedText: '성장기에 한 달에 한 번 묽은 비료를 주고, 꽃봉오리가 생기면 멈추세요.' },
  coolFlower: { repot: [9, 10], feed: [10, 11, 12, 1, 2, 3], feedEvery: 30, feedText: '꽃이 피는 가을~봄에 한 달에 한 번 묽은 비료를 주고, 여름 휴면기에는 쉬세요.' },
  fern: { repot: [4, 5, 6], feed: [4, 5, 6, 7, 8, 9], feedEvery: 45, feedText: '성장기에 한 달 반에 한 번, 권장량의 절반으로 묽게 주세요.' },
  temperate: { repot: [3, 4], feed: [3, 4, 5, 6, 7, 8, 9], feedEvery: 30, feedText: '봄부터 초가을까지 한 달에 한 번 묽은 비료를 주세요.' },
  default: { repot: [4, 5, 6], feed: [4, 5, 6, 7, 8, 9], feedEvery: 30, feedText: '성장기(봄~초가을)에 한 달에 한 번, 제품 권장량보다 묽게 주세요.' }
}

export function timingFor(plant) {
  return timing[climateFor(plant).key] ?? timing.default
}

export function seasonalTasks(plant, today) {
  const rule = timingFor(plant)
  const month = monthOf(today)
  const day = plant.registeredDate ? daysBetween(plant.registeredDate, today) : null
  const newcomer = day !== null && day >= 0 && day < 30
  const lastRepot = datesFor(plant, 'repot').at(-1)
  const lastFeed = datesFor(plant, 'feed').at(-1)
  const repotBase = lastRepot ?? plant.registeredDate
  const repotAge = repotBase ? daysBetween(repotBase, today) : null
  const inRepot = rule.repot.includes(month)
  let repot
  if (newcomer) repot = { status: 'wait', text: '들여온 지 한 달이 안 됐어요. 적응할 때까지 분갈이는 미루세요.' }
  else if (!inRepot) repot = { status: 'later', text: `분갈이 적기는 ${monthList(rule.repot)}이에요. 지금은 뿌리가 썩었을 때처럼 급한 경우에만 하세요.` }
  else if (repotAge !== null && repotAge < 365) repot = { status: 'ok', text: `분갈이 적기(${monthList(rule.repot)})지만 ${lastRepot ? '1년 안에 분갈이했어요' : '들여온 지 1년이 안 됐어요'}. 뿌리가 배수구로 나왔거나 물이 잘 안 빠질 때만 하세요.` }
  else repot = { status: 'now', text: `지금이 분갈이 적기(${monthList(rule.repot)})예요. 배수구로 뿌리가 나왔거나 흙이 딱딱해졌는지 확인하고, 필요하면 한 치수 큰 화분으로 옮기세요.` }
  const inFeed = rule.feed.includes(month)
  const sinceFeed = lastFeed ? daysBetween(lastFeed, today) : null
  let feed
  if (newcomer) feed = { status: 'wait', text: '첫 한 달은 비료를 주지 마세요. 뿌리가 자리 잡는 중이에요.' }
  else if (!inFeed) feed = { status: 'rest', text: `지금은 비료를 쉬는 시기예요. 비료 주는 시기는 ${monthList(rule.feed)}이에요.` }
  else if (sinceFeed !== null && sinceFeed < rule.feedEvery) feed = { status: 'ok', text: `${rule.feedText} 다음 비료는 ${addDays(lastFeed, rule.feedEvery)} 무렵이에요.` }
  else feed = { status: 'now', text: `비료 줄 시기예요. ${rule.feedText}` }
  return [
    { id: 'repot', title: '분갈이', last: lastRepot, ...repot },
    { id: 'feed', title: '비료', last: lastFeed, ...feed }
  ]
}

// 휴가 모드
export function tripLength(trip) {
  if (!trip?.start || !trip?.end || trip.end < trip.start) return 0
  return daysBetween(trip.start, trip.end) + 1
}

export function tripPhase(trip, today) {
  const length = tripLength(trip)
  if (!length) return 'none'
  if (today < trip.start) return 'before'
  if (today <= trip.end) return 'away'
  if (daysBetween(trip.end, today) <= 7) return 'back'
  return 'none'
}

export function vacationPlan(need, days) {
  if (need === 'low') {
    if (days <= 21) return { level: 'ok', text: '떠나기 전날 흙이 말라 있으면 흠뻑 주고, 젖어 있으면 그대로 두세요. 이 기간은 혼자 잘 버텨요.' }
    return { level: 'help', text: '3주가 넘으면 중간에 한 번 흙을 확인해 줄 사람을 부탁하세요. 떠나기 전날에는 흠뻑 주세요.' }
  }
  if (need === 'high') {
    if (days <= 4) return { level: 'ok', text: '떠나기 전날 흠뻑 주고 직사광이 없는 곳으로 옮기세요.' }
    if (days <= 10) return { level: 'prep', text: '흠뻑 준 뒤 받침에 자갈과 물을 깔거나, 심지(면 끈)를 물통에 연결해 흙이 마르지 않게 하세요. 창에서 조금 떨어뜨려 두세요.' }
    return { level: 'help', text: '흙이 마르면 금방 상하는 식물이에요. 열흘이 넘으면 물을 줄 사람을 꼭 부탁하세요.' }
  }
  if (days <= 7) return { level: 'ok', text: '떠나기 전날 흠뻑 주고 받침의 물은 버리세요.' }
  if (days <= 14) return { level: 'prep', text: '떠나기 전날 흠뻑 주고, 직사광이 없는 밝은 곳에 다른 화분과 모아 두세요. 심지 물주기를 쓰면 더 안전해요.' }
  return { level: 'help', text: '2주가 넘으면 중간에 한 번 물을 줄 사람을 부탁하세요.' }
}

export function vacationChecklist(trip) {
  const month = monthOf(trip.start)
  const before = [
    ['window', '강한 직사광이 닿지 않도록 창에서 조금 떨어뜨리기'],
    ['group', '화분을 한곳에 모아 두기 (서로 습도를 지켜 줘요)'],
    ['tidy', '시든 잎과 꽃 정리, 벌레가 없는지 확인'],
    ['nofeed', '떠나기 전에는 비료 주지 않기']
  ]
  if ([12, 1, 2].includes(month)) before.push(['heat', '난방을 끈다면 창가의 냉기를 피해 실내 안쪽으로 옮기기'])
  if ([6, 7, 8].includes(month)) before.push(['hot', '실내가 뜨거워지지 않게 커튼 치기, 베란다 화분은 그늘로'])
  const after = [
    ['soil', '흙 상태를 먼저 확인하고 말라 있으면 흠뻑 물주기'],
    ['nofeedback', '돌아와서 바로 비료 주지 않기 (회복부터)'],
    ['leaves', '처지거나 노래진 잎이 있으면 증상 진단으로 원인 확인'],
    ['pests', '잎 뒷면과 흙 표면의 벌레 확인'],
    ['spot', '원래 자리로 되돌려 놓기']
  ]
  return { before, after }
}

// 식물 일기 연속 기록과 칭찬 배지
export function activityDates(plants) {
  const dates = new Set()
  for (const plant of plants) {
    for (const list of Object.values(plant.routineHistory ?? {})) for (const date of list ?? []) dates.add(date)
    for (const list of Object.values(plant.careReviews ?? {})) for (const date of list ?? []) dates.add(date)
    for (const date of [...(plant.waterDates ?? []), ...(plant.managedDates ?? []), plant.lastWateredDate]) if (date) dates.add(date)
    for (const date of Object.keys(plant.soilChecks ?? {})) dates.add(date)
    for (const date of Object.keys(plant.conditionNotes ?? {})) dates.add(date)
    for (const date of Object.values(plant.firstMonth ?? {})) dates.add(date)
    for (const entry of plant.growthEntries ?? []) if (entry.date) dates.add(entry.date)
  }
  return [...dates].filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)).sort()
}

export function streaks(dates, today) {
  const set = new Set(dates)
  let current = 0
  let cursor = set.has(today) ? today : addDays(today, -1)
  while (set.has(cursor)) {
    current++
    cursor = addDays(cursor, -1)
  }
  let best = 0
  let run = 0
  let previous = null
  for (const date of dates) {
    run = previous && daysBetween(previous, date) === 1 ? run + 1 : 1
    best = Math.max(best, run)
    previous = date
  }
  return { current, best, today: set.has(today), total: dates.length }
}

function hasNewLeaf(plant) {
  const entries = [...(plant.growthEntries ?? [])].sort((first, second) => first.date.localeCompare(second.date))
  let previous = null
  for (const entry of entries) {
    if (/새\s*잎|새순/.test(entry.note ?? '')) return true
    const leaves = entry.leaves === '' || entry.leaves == null ? null : Number(entry.leaves)
    if (leaves !== null && previous !== null && leaves > previous) return true
    if (leaves !== null) previous = leaves
  }
  return Object.values(plant.conditionNotes ?? {}).some((note) => /새\s*잎|새순/.test(note))
}

export function badges(plants, today) {
  const dates = activityDates(plants)
  const streak = streaks(dates, today)
  const some = (test) => plants.some(test)
  const list = [
    ['first-plant', '🌱', '첫 반려식물', '식물을 처음 등록했어요.', plants.length >= 1],
    ['plants-5', '🪴', '식물 친구 다섯', '식물 5개를 등록했어요.', plants.length >= 5],
    ['first-water', '💧', '첫 물주기 기록', '물 준 날을 처음 기록했어요.', some((plant) => datesFor(plant, 'water').length > 0)],
    ['soil-check', '👆', '흙 먼저 확인', '물 주기 전에 흙 상태를 기록했어요.', some((plant) => Object.keys(plant.soilChecks ?? {}).length > 0)],
    ['streak-3', '🔥', '3일 연속 기록', '3일 연속으로 무엇이든 기록했어요.', streak.best >= 3],
    ['streak-7', '📅', '일주일 연속 기록', '7일 연속으로 기록했어요.', streak.best >= 7],
    ['streak-30', '🏆', '30일 연속 기록', '30일 연속으로 기록했어요.', streak.best >= 30],
    ['first-growth', '📏', '첫 성장 기록', '키나 잎 수를 처음 기록했어요.', some((plant) => (plant.growthEntries ?? []).length > 0)],
    ['first-photo', '📷', '첫 성장 사진', '성장 사진을 처음 남겼어요.', some((plant) => (plant.growthEntries ?? []).some((entry) => entry.photo))],
    ['new-leaf', '🌿', '첫 새잎', '잎 수가 늘었거나 메모에 새잎을 기록했어요.', some(hasNewLeaf)],
    ['first-month', '🎉', '첫 30일 완주', '첫 30일 가이드를 모두 마쳤어요.', some((plant) => firstMonthSteps.every(({ id }) => plant.firstMonth?.[id]))],
    ['diagnose', '🩺', '꼼꼼한 관찰', '증상 진단 결과를 메모에 기록했어요.', some((plant) => Object.values(plant.conditionNotes ?? {}).some((note) => note.includes('증상:')))]
  ].map(([id, icon, title, text, earned]) => ({ id, icon, title, text, earned }))
  return { streak, badges: list }
}

// 구매 가이드
export const buyingGuide = [
  ['잎', [
    ['leaf-color', '잎 색이 고르고 윤기가 있어요. 노랗거나 갈색 잎이 많지 않아요.'],
    ['leaf-new', '새잎이나 새순이 보여요. 잘 자라고 있다는 뜻이에요.'],
    ['leaf-spots', '잎에 갈색·검은 반점이나 구멍이 없어요.'],
    ['leaf-droop', '잎이 축 처지거나 쭈글쭈글하지 않아요.']
  ]],
  ['벌레', [
    ['bug-under', '잎 뒷면을 뒤집어 봤는데 작은 벌레, 하얀 솜, 거미줄이 없어요.'],
    ['bug-sticky', '잎이나 화분 주변이 끈적이지 않아요.'],
    ['bug-gnat', '흙 위로 작은 날벌레가 날아다니지 않아요.']
  ]],
  ['줄기·뿌리', [
    ['stem-firm', '줄기 밑동을 살짝 눌러 봤을 때 단단해요. 물렁하거나 검지 않아요.'],
    ['root-wobble', '화분을 살짝 흔들었을 때 식물이 흔들리지 않고 자리 잡혀 있어요.'],
    ['root-hole', '배수구로 뿌리가 너무 많이 삐져나오지 않았어요.']
  ]],
  ['흙·화분', [
    ['soil-smell', '흙에서 퀴퀴한 냄새가 나지 않고, 흙 표면에 곰팡이가 없어요.'],
    ['soil-wet', '흙이 질척하게 젖어 있지 않아요.'],
    ['pot-hole', '화분 바닥에 물 빠짐 구멍이 있어요. 없으면 집에 와서 옮겨 심을 준비를 하세요.']
  ]]
]
export const buyingTips = [
  '처음이라면 꽃이 화려한 식물보다 잎을 보는 튼튼한 식물(스킨답서스, 산세베리아, 금전수 등)이 키우기 쉬워요.',
  '집에 둘 자리의 밝기를 먼저 정하고 그 자리에 맞는 식물을 고르세요. 식물 추천 메뉴를 참고하세요.',
  '반려동물이 있다면 독성이 없는 식물인지 꼭 확인하세요.',
  '겨울에는 이동하면서 냉해를 입기 쉬우니 신문지나 비닐로 감싸서 가져오세요.',
  '집에 오면 일주일 정도 다른 화분과 조금 떨어뜨려 두고 벌레를 확인하세요.'
]

// QR 라벨 주소
export function plantUrl(base, id) {
  if (!base) return ''
  try {
    const url = new URL(base)
    if (!/^https?:$/.test(url.protocol)) return ''
    url.hash = `plant/${encodeURIComponent(id)}`
    return url.href
  } catch {
    return ''
  }
}

// 식물 이름 직접 입력 · 도감 자동완성: 한글 이름(부분 입력, 초성 "ㅁㅅㅌ"), 별칭, 학명으로 찾습니다.
const initials = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'

export function normalize(value) {
  return String(value ?? '').normalize('NFC').toLocaleLowerCase().replace(/\s+/g, '')
}

export function chosung(value) {
  return [...normalize(value)].map((char) => {
    const code = char.charCodeAt(0) - 0xac00
    return code >= 0 && code < 11172 ? initials[Math.floor(code / 588)] : char
  }).join('')
}

const onlyInitials = (query) => /^[ㄱ-ㅎ]+$/.test(query)

function score(entry, query) {
  const name = normalize(entry.name)
  if (onlyInitials(query)) {
    const initialName = chosung(entry.name)
    if (initialName.startsWith(query)) return 3
    if (initialName.includes(query)) return 4
    return chosung(entry.aliases).includes(query) ? 6 : null
  }
  if (name === query) return 0
  if (name.startsWith(query)) return 1
  if (name.includes(query)) return 2
  if (normalize(entry.aliases).includes(query)) return 5
  if (normalize(entry.scientific).includes(query)) return 6
  return null
}

// groups: [[key, entries], ...] in priority order. Returns [{ key, entry, value }].
export function suggestPlants(groups, text, limit = 8) {
  const query = normalize(text)
  if (!query) return []
  const seen = new Set()
  const matches = []
  let order = 0
  for (const [key, entries] of groups) {
    entries.forEach((entry, index) => {
      const rank = entry?.name ? score(entry, query) : null
      const id = normalize(entry?.name)
      if (rank === null || seen.has(id)) return
      seen.add(id)
      matches.push({ key, entry, value: `${key}:${index}`, rank, order: order++ })
    })
  }
  return matches
    .sort((a, b) => a.rank - b.rank || a.entry.name.length - b.entry.name.length || a.order - b.order)
    .slice(0, limit)
    .map(({ key, entry, value }) => ({ key, entry, value }))
}
