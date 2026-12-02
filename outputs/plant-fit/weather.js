// 날씨 알림: Open-Meteo(무료, 키 없음) 예보를 받아 화분 위치·식물 유형에 맞는 알림을 만듭니다.
// 인터넷이 없거나 실패하면 마지막으로 받은 예보를 쓰고, 그것도 없으면 조용히 넘어갑니다.
import { climateFor } from './plant-climate.js'

export const koreanCities = [
  ['서울', 37.5665, 126.978], ['인천', 37.4563, 126.7052], ['수원', 37.2636, 127.0286], ['성남', 37.4201, 127.1265],
  ['고양', 37.6584, 126.832], ['용인', 37.2411, 127.1776], ['의정부', 37.7381, 127.0338], ['파주', 37.7599, 126.78],
  ['춘천', 37.8813, 127.7298], ['원주', 37.3422, 127.9202], ['강릉', 37.7519, 128.8761], ['속초', 38.207, 128.5918],
  ['청주', 36.6424, 127.489], ['충주', 36.991, 127.9259], ['천안', 36.8151, 127.1139], ['세종', 36.48, 127.289],
  ['대전', 36.3504, 127.3845], ['전주', 35.8242, 127.148], ['군산', 35.9676, 126.7366], ['광주', 35.1595, 126.8526],
  ['목포', 34.8118, 126.3922], ['여수', 34.7604, 127.6622], ['순천', 34.9507, 127.4872], ['대구', 35.8714, 128.6014],
  ['안동', 36.5684, 128.7294], ['포항', 36.019, 129.3435], ['구미', 36.1195, 128.3446], ['경주', 35.8562, 129.2247],
  ['울산', 35.5384, 129.3114], ['부산', 35.1796, 129.0756], ['창원', 35.2281, 128.6811], ['진주', 35.18, 128.1076],
  ['제주', 33.4996, 126.5312], ['서귀포', 33.2541, 126.56]
].map(([name, lat, lon]) => ({ name, lat, lon }))

export function nearestCity(lat, lon) {
  let best = koreanCities[0]
  let bestDistance = Infinity
  for (const city of koreanCities) {
    const distance = (city.lat - lat) ** 2 + ((city.lon - lon) * Math.cos(lat * Math.PI / 180)) ** 2
    if (distance < bestDistance) [best, bestDistance] = [city, distance]
  }
  return best
}

export function forecastUrl({ lat, lon }) {
  const query = new URLSearchParams({
    latitude: lat.toFixed(3), longitude: lon.toFixed(3), timezone: 'Asia/Seoul', forecast_days: '3', wind_speed_unit: 'ms',
    current: 'temperature_2m,relative_humidity_2m',
    daily: 'temperature_2m_min,temperature_2m_max,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max'
  })
  return `https://api.open-meteo.com/v1/forecast?${query}`
}

// Open-Meteo 응답을 앱에서 쓰는 단순한 모양으로 바꿉니다.
export function parseForecast(json, fetchedAt = new Date().toISOString()) {
  const daily = json?.daily
  if (!daily?.time?.length) throw new Error('날씨 응답에 일별 예보가 없습니다.')
  const number = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null)
  const days = daily.time.map((date, index) => ({
    date,
    min: number(daily.temperature_2m_min?.[index]),
    max: number(daily.temperature_2m_max?.[index]),
    rain: number(daily.precipitation_sum?.[index]),
    rainChance: number(daily.precipitation_probability_max?.[index]),
    gust: number(daily.wind_gusts_10m_max?.[index])
  }))
  return {
    fetchedAt,
    current: { temperature: number(json.current?.temperature_2m), humidity: number(json.current?.relative_humidity_2m) },
    days
  }
}

// 화분 자리를 날씨 영향 정도로 나눕니다. 이름에 '온실'이 있으면 바람·비는 막아 준다고 봅니다.
export function exposureFor(placeLabel = '') {
  const place = String(placeLabel ?? '')
  if (/실외|외부|옥상|마당|노지|테라스|발코니|화단|정원/.test(place) && !/온실/.test(place)) return 'outside'
  if (/베란다/.test(place)) return /온실/.test(place) ? 'greenhouse' : 'veranda'
  if (/창가|창문|창틀|창 /.test(place)) return 'window'
  return 'indoor'
}

// 바깥 최저기온으로 화분 자리의 최저기온을 대략 추정합니다(보수적으로 낮게 잡음).
const shelter = { outside: 0, veranda: 6, greenhouse: 9, window: 12 }
const placeName = { outside: '바깥은', veranda: '베란다는', greenhouse: '베란다 온실은', window: '창가는' }

const rainy = (day) => day && ((day.rain ?? 0) >= 5 || (day.rainChance ?? 0) >= 60)
const dayWord = (index) => ['오늘', '내일', '모레'][index] ?? '곧'
const degrees = (value) => `${Math.round(value * 10) / 10}°C`

export function weatherAlerts(plant, forecast, placeLabel = '', today) {
  const days = forecast?.days ?? []
  const start = Math.max(0, days.findIndex((day) => day.date === today))
  const near = days.slice(start, start + 2)
  if (!near.length) return []
  const climate = climateFor(plant)
  const exposure = exposureFor(placeLabel)
  const succulent = climate.key === 'succulent'
  const month = Number(String(today ?? near[0].date).slice(5, 7))
  const alerts = []
  const add = (id, level, title, text, extra = {}) => alerts.push({ id, level, title, text, weather: true, ...extra })

  // 한파·냉해
  const coldest = near.reduce((low, day, index) => (day.min != null && (low == null || day.min < low.day.min) ? { day, index } : low), null)
  if (coldest && exposure !== 'indoor') {
    const spot = coldest.day.min + shelter[exposure]
    const when = coldest.index === 0 ? '오늘' : `${dayWord(coldest.index)} 아침`
    const where = exposure === 'outside' ? '' : ` ${placeName[exposure]} 대략 ${degrees(spot)}까지 내려갈 수 있어요.`
    const head = `${when} 최저 ${degrees(coldest.day.min)} 예보예요.${where}`
    if (spot < climate.minTemp) {
      const move = exposure === 'window' ? '밤에는 창에서 떼어 방 안쪽으로 옮기고, 잎이 유리에 닿지 않게 하세요.'
        : '오늘 밤에는 따뜻한 실내로 들여놓으세요.'
      add('weather-cold', 'warn', exposure === 'window' ? '한파: 창가 냉기 주의' : '한파: 실내로 들여놓으세요',
        `${head} 이 식물은 ${degrees(climate.minTemp)} 아래에서 냉해를 입기 쉬워요. ${move}`,
        { supersedes: ['winter-outdoor-frost', 'winter-window-cold'] })
    } else if (exposure !== 'window' && (spot < climate.minTemp + 3 || (exposure === 'outside' && coldest.day.min <= 0))) {
      add('weather-chilly', 'info', '쌀쌀한 밤 대비',
        `${head} 견딜 수 있는 온도에 가까워요. 화분을 벽 쪽으로 모으고 뿌리 부분을 감싸 주세요.`,
        { supersedes: ['winter-outdoor-frost'] })
    }
  }

  // 폭염·고온
  const hottest = near.reduce((high, day, index) => (day.max != null && (high == null || day.max > high.day.max) ? { day, index } : high), null)
  if (hottest && hottest.day.max >= 33 && exposure !== 'indoor') {
    const tips = {
      outside: '한낮에는 그늘로 옮기고, 아침 일찍 물을 주세요. 뜨거운 바닥에서 화분을 띄우세요.',
      veranda: '한낮 베란다는 바깥보다 훨씬 뜨거워져요. 창을 열어 바람이 통하게 하고, 직사광은 커튼으로 거르세요.',
      greenhouse: '온실 안은 금방 40°C를 넘을 수 있어요. 문을 열어 환기하세요.',
      window: '유리창 너머 한낮 햇빛이 잎을 태울 수 있어요. 11~15시에는 얇은 커튼을 치세요.'
    }
    add('weather-heat', 'warn', '폭염: 한낮 더위 주의',
      `${dayWord(hottest.index)} 최고 ${degrees(hottest.day.max)} 예보예요. ${tips[exposure]}${succulent ? '' : ' 흙이 평소보다 빨리 마르니 아침에 흙을 확인하세요.'}`,
      { supersedes: ['summer-heat'] })
  }

  // 비·강풍 (바깥 화분)
  if (exposure === 'outside') {
    const heavy = near.findIndex((day) => (day.rain ?? 0) >= 30)
    const wet = near.findIndex(rainy)
    if (heavy >= 0) {
      add('weather-heavy-rain', 'warn', '많은 비 예보',
        `${dayWord(heavy)} 비가 ${Math.round(near[heavy].rain)}mm 넘게 올 수 있어요. 처마 밑이나 실내로 옮기고, 받침에 고인 물은 바로 버리세요.`)
    } else if (wet >= 0) {
      add('weather-rain', 'info', '비 예보: 물주기 쉬기',
        `${dayWord(wet)} 비 소식이 있어요${near[wet].rainChance != null ? ` (강수 확률 ${near[wet].rainChance}%)` : ''}. 바깥 화분은 물을 주지 말고, 비 온 뒤 받침의 물을 비우세요.`)
    }
    const windy = near.findIndex((day) => (day.gust ?? 0) >= 14)
    if (windy >= 0) {
      add('weather-wind', 'warn', '강한 바람 주의',
        `${dayWord(windy)} 순간 바람이 초속 ${Math.round(near[windy].gust)}m까지 불 수 있어요. 키 큰 화분은 낮은 곳이나 벽 쪽으로 옮기세요.`)
    }
  }

  // 비 오는 날이 이어질 때 (모든 화분)
  const spell = days.slice(start, start + 3)
  if (spell.length >= 3 && spell.every(rainy)) {
    add('weather-rainy-spell', 'info', month >= 6 && month <= 8 ? '장마: 비 오는 날이 이어져요' : '비 오는 날이 이어져요',
      `앞으로 3일 동안 비 소식이 있어요. 습해서 흙이 늦게 마르니 날짜보다 흙을 먼저 확인하고, 창을 열어 환기해 곰팡이와 뿌리파리를 막으세요.`,
      { link: 'fungusgnat', supersedes: ['summer-monsoon'] })
  }
  return alerts
}

// 날씨 알림이 같은 내용을 더 구체적으로 알려 주면 계절 알림은 숨깁니다.
export function mergeAlerts(seasonal, weather) {
  const replaced = new Set(weather.flatMap((alert) => alert.supersedes ?? []))
  return [...weather, ...seasonal.filter((alert) => !replaced.has(alert.id))]
}

export function forecastSummary(forecast, today) {
  const days = forecast?.days ?? []
  const start = Math.max(0, days.findIndex((day) => day.date === today))
  return days.slice(start, start + 2).map((day, index) => {
    const parts = [`${dayWord(index)} ${day.min == null ? '-' : Math.round(day.min)}° / ${day.max == null ? '-' : Math.round(day.max)}°`]
    if (rainy(day)) parts.push(`비 ${day.rainChance != null ? `${day.rainChance}%` : `${Math.round(day.rain)}mm`}`)
    return parts.join(' ')
  }).join(' · ')
}

export function isStale(forecast, now = Date.now(), maxAgeMs = 2 * 3600_000) {
  return !forecast?.fetchedAt || now - Date.parse(forecast.fetchedAt) > maxAgeMs
}

export async function fetchForecast(location, fetchImpl = fetch, timeoutMs = 10_000) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null
  try {
    const response = await fetchImpl(forecastUrl(location), controller ? { signal: controller.signal } : undefined)
    if (!response.ok) throw new Error(`날씨 서버 응답 ${response.status}`)
    return parseForecast(await response.json())
  } finally {
    if (timer) clearTimeout(timer)
  }
}
