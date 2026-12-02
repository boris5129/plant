import { climateFor } from './plant-climate.js'
import { carePlans, datesFor, nextCareDate } from './care.js'

export function addDays(date, days) {
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

export function daysBetween(from, to) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

// 2. 오늘 할 일: 모든 화분의 예정 관리를 오늘(지난 일정 포함)과 이번 주로 묶습니다.
export function careTasks(plants, today, weekDays = 7) {
  const todayTasks = []
  const weekTasks = []
  const weekEnd = addDays(today, weekDays)
  for (const plant of plants) {
    for (const plan of carePlans(plant)) {
      if (!plan.enabled || !plan.interval) continue
      const done = datesFor(plant, plan.id).includes(today)
      const reviewed = (plant.careReviews?.[plan.id] ?? []).includes(today)
      const base = { plant, plan, key: `${plant.id}:${plan.id}` }
      if (done || reviewed) {
        todayTasks.push({ ...base, date: today, done, reviewed: reviewed && !done, late: 0 })
        continue
      }
      const date = nextCareDate(plant, plan)
      if (!date) continue
      if (date <= today) todayTasks.push({ ...base, date, done: false, reviewed: false, late: daysBetween(date, today) })
      else if (date <= weekEnd) weekTasks.push({ ...base, date, done: false, reviewed: false, late: 0 })
    }
  }
  const finished = (task) => task.done || task.reviewed
  todayTasks.sort((a, b) => Number(finished(a)) - Number(finished(b)) || a.date.localeCompare(b.date) || a.plan.title.localeCompare(b.plan.title))
  weekTasks.sort((a, b) => a.date.localeCompare(b.date) || a.plan.title.localeCompare(b.plan.title))
  return { today: todayTasks, week: weekTasks }
}

// 3. 계절별 관리 알림: 달(서울 기준), 식물 유형, 실제 위치를 함께 봅니다.
const windowPlace = /창가|창문|창 |베란다|발코니|실외|외부|옥상|마당|노지|테라스/
const outdoorPlace = /베란다|발코니|실외|외부|옥상|마당|노지|테라스/

export function seasonalAlerts(plant, today, placeLabel = '') {
  const month = Number(today.slice(5, 7))
  const day = Number(today.slice(8, 10))
  const climate = climateFor(plant)
  const place = String(placeLabel ?? '')
  const nearWindow = windowPlace.test(place)
  const outdoor = outdoorPlace.test(place)
  const succulent = climate.key === 'succulent'
  const alerts = []
  const add = (id, level, title, text, link) => alerts.push({ id, level, title, text, ...(link ? { link } : {}) })
  const within = (...months) => months.includes(month)

  if (within(11, 12, 1, 2, 3) && outdoor) {
    add('winter-outdoor-frost', climate.minTemp >= 0 ? 'warn' : 'info', '베란다·실외 동해 주의',
      climate.minTemp >= 0
        ? `최저기온이 ${climate.minTemp}°C 아래로 예보되면 실내로 들이세요. 화분 흙이 얼면 뿌리가 상해요.`
        : '추위에 비교적 강하지만 화분은 땅보다 빨리 얼어요. 한파 예보에는 화분을 벽 쪽으로 모으고 뿌리 부분을 감싸 주세요.')
  } else if (within(11, 12, 1, 2, 3) && nearWindow && climate.minTemp >= 5) {
    add('winter-window-cold', climate.minTemp >= 10 ? 'warn' : 'info', '창가 냉해 주의',
      `${climate.minTemp}°C 아래에서 냉해를 입기 쉬운 식물이에요. 밤에는 유리창 냉기가 그대로 닿으니 창에서 30cm 이상 떼거나 커튼 안쪽으로 옮기고, 잎이 유리에 닿지 않게 하세요.`)
  } else if (within(12, 1, 2) && climate.minTemp >= 12) {
    add('winter-draft', 'info', '찬바람·온도 변화 주의',
      `최저 ${climate.minTemp}°C 이상을 좋아해요. 현관·창문 틈 찬바람과 환기할 때 들어오는 냉기가 직접 닿지 않게 하세요.`)
  }
  if (within(12, 1, 2)) {
    add('winter-water', 'info', '겨울 물주기 줄이기', succulent
      ? '겨울에는 거의 자라지 않아요. 흙이 완전히 마른 뒤에도 며칠 더 기다렸다가 따뜻한 날 오전에 조금만 주세요.'
      : '성장이 느려져 흙이 늦게 마릅니다. 흙을 확인하는 간격을 늘리고, 실온에 둔 물을 따뜻한 오전에 주세요.')
    if (climate.humidityMin >= 45 || /약함/.test(climate.airDry)) {
      add('winter-heating-dry', 'warn', '난방 건조 주의',
        '촉촉한 공기를 좋아하는 식물이에요. 난방기·온풍기 바람이 닿지 않게 하고, 가습기나 물받침 쟁반으로 습도를 40% 이상으로 유지하세요. 건조하면 응애가 생기기 쉬워요.', 'spidermite')
    }
  }
  if (within(3, 4, 5)) {
    if (climate.minTemp >= 5 && outdoor) {
      add('spring-acclimate', 'info', '바깥에 내놓을 때는 천천히',
        `밤 기온이 ${climate.minTemp + 5}°C 이상으로 안정된 뒤 내놓으세요. 실내에 있던 식물은 반그늘에서 1~2주 적응시킨 뒤 햇빛을 늘려야 잎이 타지 않아요.`)
    }
  }
  if (within(4, 5, 6, 9)) {
    add('pest-season', 'info', '해충이 늘어나는 시기', '기온이 오르면 응애·진딧물·깍지벌레가 늘어요. 일주일에 한 번 잎 뒷면과 새순을 살펴보세요.', 'all')
  }
  if (within(6, 7, 8)) {
    if (nearWindow && !succulent) {
      add('summer-sun', 'warn', '한여름 직사광 주의', '유리창을 통과한 한낮 햇빛은 잎을 태울 수 있어요. 11~15시에는 얇은 커튼으로 빛을 거르세요.')
    } else if (nearWindow && succulent) {
      add('summer-sun', 'info', '한여름 과열 주의', '햇빛은 좋아하지만 통풍 없는 창가는 한낮에 매우 뜨거워져요. 창을 열어 바람이 통하게 하세요.')
    }
    if (outdoor && within(7, 8)) add('summer-heat', 'warn', '베란다 고온 주의', '한낮 베란다는 35°C 넘게 올라갈 수 있어요. 창을 열어 환기하고, 화분이 뜨거운 바닥에 닿지 않게 받침대를 쓰세요.')
    if (month === 7 || (month === 6 && day >= 20)) {
      add('summer-monsoon', 'warn', '장마철 과습·곰팡이 주의', '습도가 높아 흙이 잘 마르지 않아요. 날짜보다 흙을 확인하고, 환기로 곰팡이와 뿌리파리를 막으세요.', 'fungusgnat')
    }
    if (succulent) add('summer-dormant', 'info', '여름 휴면기 물 줄이기', '덥고 습한 여름에는 생장이 멈추는 다육이 많아요. 물을 줄이고 바람이 잘 통하는 그늘진 밝은 곳에 두세요.')
  }
  if (within(9, 10, 11)) {
    if (outdoor && climate.minTemp >= 5 && within(9, 10)) {
      add('autumn-bring-in', 'warn', '실내로 들일 준비', `밤 기온이 ${climate.minTemp + 5}°C 아래로 내려가기 시작하면 실내로 들이세요. 들이기 전에 잎 뒷면과 흙에 벌레가 없는지 확인하세요.`, 'all')
    }
    if (within(10, 11)) add('autumn-water', 'info', '물주기 간격 늘리기', '기온이 내려가면 흙이 늦게 말라요. 여름 간격 그대로 주지 말고 흙을 확인한 뒤 주세요.')
  }
  return alerts
}

// 5. 물주기 패턴 분석
const baseInterval = { high: 4, mid: 7, low: 14 }

export function expectedInterval(need, today) {
  const month = Number(today.slice(5, 7))
  const base = baseInterval[need] ?? baseInterval.mid
  if ([12, 1, 2].includes(month)) return Math.round(base * 1.5)
  if ([6, 7, 8].includes(month) && need !== 'low') return Math.max(2, Math.round(base * 0.8))
  return base
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

const round1 = (value) => Math.round(value * 10) / 10

export function wateringAnalysis(plant, today, { days = 180, need = 'mid' } = {}) {
  const start = addDays(today, -days)
  const all = datesFor(plant, 'water').filter((date) => date <= today)
  const dates = all.filter((date) => date >= start)
  const plan = carePlans(plant).find(({ id }) => id === 'water')
  const custom = Boolean(plan?.enabled && plan.interval)
  const target = custom ? plan.interval : expectedInterval(need, today)
  const low = Math.max(1, Math.floor(target * 0.6))
  const high = Math.ceil(target * 1.5)
  const soil = plant.soilChecks ?? {}
  const intervals = dates.slice(1).map((date, index) => {
    const length = daysBetween(dates[index], date)
    return { from: dates[index], to: date, days: length, status: length < low ? 'often' : length > high ? 'late' : 'ok', wetSoil: soil[date] === 'wet' }
  })
  const counts = { often: 0, ok: 0, late: 0 }
  for (const { status } of intervals) counts[status]++
  const wetWaterings = dates.filter((date) => soil[date] === 'wet').length
  const lengths = intervals.map(({ days: length }) => length)
  const average = lengths.length ? round1(lengths.reduce((sum, value) => sum + value, 0) / lengths.length) : null
  const middle = lengths.length ? median(lengths) : null
  const spread = lengths.length > 2 ? Math.sqrt(lengths.reduce((sum, value) => sum + (value - average) ** 2, 0) / lengths.length) / average : 0
  const sinceLast = all.length ? daysBetween(all.at(-1), today) : null
  const result = {
    dates, intervals, counts, average, median: middle, target, low, high, custom, wetWaterings, sinceLast,
    targetSource: custom ? '설정한 물주기 간격' : '식물 유형과 계절로 추정한 간격'
  }
  if (intervals.length < 2) {
    return { ...result, verdict: 'insufficient', message: `물주기 기록이 ${dates.length}건이에요. 세 번 이상 기록하면 간격을 분석해 드려요.`, tips: [] }
  }
  const total = intervals.length
  const tips = []
  let verdict = 'good'
  let message = `최근 물주기 간격이 평균 ${average}일로 기준 ${target}일과 잘 맞아요.`
  if (counts.often / total >= 0.4 && counts.often >= counts.late) {
    verdict = 'often'
    message = `물을 자주 주는 편이에요. 평균 ${average}일 간격으로 기준 ${target}일보다 짧아요.`
    tips.push('물 주기 전에 흙 확인 카드로 속흙이 말랐는지 먼저 확인하세요.', '과습이 이어지면 잎이 노래지고 뿌리가 상할 수 있어요.')
  } else if (counts.late / total >= 0.4) {
    verdict = 'late'
    message = `물주기가 늦어지는 편이에요. 평균 ${average}일 간격으로 기준 ${target}일보다 길어요.`
    tips.push('오늘 할 일 목록에서 물주기 일정을 확인해 보세요.', '흙이 바싹 마르는 일이 잦으면 잎 끝이 마르거나 처질 수 있어요.')
  } else if (spread > 0.5) {
    verdict = 'irregular'
    message = `평균은 ${average}일이지만 간격이 들쭉날쭉해요 (${Math.min(...lengths)}~${Math.max(...lengths)}일).`
    tips.push('정해진 요일에 흙을 확인하는 습관을 들이면 간격이 고르게 돼요.')
  }
  if (wetWaterings) tips.push(`흙이 젖어 있다고 기록한 날 물을 준 적이 ${wetWaterings}번 있어요. 젖은 날은 미루세요.`)
  if (sinceLast !== null && plan?.enabled && sinceLast > high) tips.push(`마지막 물주기 후 ${sinceLast}일이 지났어요. 오늘 흙을 확인해 보세요.`)
  if (!custom) tips.push('관리조건의 항목·주기 설정에서 물주기 간격을 지정하면 그 값을 기준으로 분석해요.')
  return { ...result, verdict, message, tips }
}
