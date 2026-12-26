import data from './original-data.js'
import { corePlants, plants, indoorPlants, types, originalGroup, seasonalCare, seasons, careFor, recommendationFor, seasonalPlacementFor, lightExamples } from './catalog.js'
import { extraPlants, climateFor, climateSource } from './plant-climate.js'
import { readPlantWorkbook } from './workbook.js'
import { buildBackupWorkbook } from './backup.js'
import { readPhoto, savePhoto, deletePhoto } from './photos.js'
import { growthPhotoId, metric, showDashboardTrend, showGrowth } from './growth.js'
import { basicCare, carePlans, datesFor as routineDates, nextCareDate, setCompletion } from './care.js'
import { seasonalTasks, tripLength, tripPhase, vacationPlan, vacationChecklist, badges as diaryBadges, buyingGuide, buyingTips, plantUrl } from './extras.js'
import { careTasks, seasonalAlerts, wateringAnalysis, daysBetween } from './insights.js'
import { pestGuide, pestKinds, causeToPest, pestSafety } from './pests.js'
import { koreanCities, nearestCity, weatherAlerts, mergeAlerts, forecastSummary, isStale, fetchForecast } from './weather.js'
import { suggestPlants } from './extras.js'
import { plantFacets, matchesFacets, facetTags, facetSummary, facetFilters, facetLabels, airSource } from './plant-traits.js'
import { rootInfo, rootNeed, rootForms, rootDepths, rootWets, rootRepots, rootActions, rootShapes, rootHealth, rootWords, rootWordsNote, rootGuides } from './roots.js'
import { beginnerInfo, toxicitySource, waterNeed, soilMethod, soilStates, wateringBasics, firstMonthSteps, plantDay, symptoms, diagnose, recommendQuestions, recommendPlants } from './beginner.js'

const $ = (selector) => document.querySelector(selector)
const key = 'plant-fit.plants.v1'
const workbookKey = 'plant-fit.workbook.v1'
const hiddenAlertsKey = 'plant-fit.hidden-alerts.v1'
const themeKey = 'plant-fit.theme.v1'
const weatherPlaceKey = 'plant-fit.weather-place.v1'
const weatherCacheKey = 'plant-fit.weather-cache.v1'
const editor = $('#editor')
const form = $('#plant-form')
const picker = $('#plant-picker')
const dashboard = $('#owned-detail')
$('main').insertBefore(dashboard, $('#message'))
const careFields = ['wateringRule', 'seasonalRule', 'recommendedPlace']
let editingId = null
let actualLocationChosen = false
let returnToCare = false
let customDraft = []
let archivedDraft = []
let catalogPage = 1
let ownedPage = 1
const pageSize = 8
const seoulDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' })
let today = seoulDate.format(new Date())
let detailPlantId = null
let selectedDate = today
let calendarMonth = today.slice(0, 7)
let saved = []
let uploaded = []
try {
  const stored = JSON.parse(localStorage.getItem(key) ?? '[]')
  if (!Array.isArray(stored)) throw new Error('Invalid saved plants')
  saved = stored
} catch {
  $('#message').textContent = '저장된 식물 목록을 읽을 수 없습니다.'
}
try {
  uploaded = JSON.parse(localStorage.getItem(workbookKey) ?? '[]')
  if (!Array.isArray(uploaded)) uploaded = []
} catch {
  $('#import-status').textContent = '저장된 엑셀 목록을 읽을 수 없습니다.'
}

const originals = data.plants.map(([id, name, scientific, ...conditions]) => ({
  id, name, scientific, conditions, group: originalGroup(id)
}))
const category = $('#category')
$('#source option[value=indoor]').textContent = `실내 반려식물 · ${indoorPlants.length}개`
// 전체 목록: 같은 식물(학명 또는 이름이 같음)은 자료가 가장 많은 목록의 것 하나만 남깁니다.
const allCatalog = (() => {
  const seen = new Set()
  const keyOf = (value) => (value ?? '').normalize('NFKC').replace(/\s+/g, '').toLowerCase()
  return [...indoorPlants, ...corePlants, ...extraPlants, ...originals].filter((plant) => {
    const keys = [keyOf(plant.name), keyOf(plant.scientific)].filter(Boolean)
    if (keys.some((value) => seen.has(value))) return false
    keys.forEach((value) => seen.add(value))
    return true
  })
})()
$('#source option[value=all]').textContent = `전체 목록 · ${allCatalog.length}개`
const facetSelects = facetFilters.map(([id, label]) => {
  const select = document.createElement('select')
  select.id = `facet-${id}`
  select.add(new Option('전체', ''))
  for (const [value, text] of Object.entries(facetLabels[id])) select.add(new Option(text, value))
  const wrapper = document.createElement('label')
  wrapper.append(label, select)
  $('#facet-controls').append(wrapper)
  return [id, select]
})
const facetCache = new Map()
function facetsFor(plant) {
  const season = $('#season').value || '봄'
  const cacheKey = `${season}|${plant.guideId ?? plant.id}|${plant.name}`
  if (!facetCache.has(cacheKey)) facetCache.set(cacheKey, plantFacets(plant, findRecommendation(plant)?.profile, season))
  return facetCache.get(cacheKey)
}
category.add(new Option('모든 종류', ''))
for (const type of types) category.add(new Option(type, type))
const headings = data.headers.slice(3)
const conditionFields = headings.map((heading, index) => {
  const isSeason = index < 4
  const isPlace = index >= 9
  const special = isSeason || isPlace
  const label = document.createElement('label')
  const select = document.createElement('select')
  select.name = `condition-${index}`
  label.append(special ? heading : data.groups[index + 3], select)
  const choices = isSeason ? ['1: 해당함', '2: 해당하지 않음']
    : isPlace ? ['1: 적절함', '2: 적절하지 않음'] : heading.split('\n')
  select.add(new Option('미입력', ''))
  for (const choice of choices) select.add(new Option(choice, choice.split(':')[0]))
  $('#conditions').append(label)
  return select
})

const places = new Map(data.places.map(([code, name]) => [code, name]))
const locationInput = $('#actual-place')
locationInput.add(new Option('미지정', ''))
for (const [code, name] of places) locationInput.add(new Option(name, code))
const extraLocations = ['실내 밝은 창가', '커튼으로 햇빛을 거른 창가', '실내 간접광 선반',
  '실내 식물등 아래', '통풍되는 베란다', '냉기가 닿지 않는 실내']

function labelForPlace(value) {
  return places.get(value) ?? (value?.startsWith('place:') ? value.slice('place:'.length) : value)
}

function locationOption(name) {
  return [...places].find(([, label]) => label === name)?.[0] ?? `place:${name}`
}

function ensureLocationOption(value) {
  if (value && ![...locationInput.options].some((option) => option.value === value)) {
    locationInput.add(new Option(labelForPlace(value), value))
  }
}

function seasonForDate(date) {
  const month = Number(date?.slice(5, 7))
  return month >= 1 && month <= 12 ? seasons[(Math.floor((month % 12) / 3) + 3) % 4] : null
}

function updateRegistrationPlacement() {
  const season = seasonForDate(form.elements.namedItem('registeredDate').value)
  const recommendation = season ? form.elements.namedItem(`placement-${season}`).value.trim() : ''
  $('#registration-placement-title').textContent = season ? `${season} 추천 장소` : '등록일 기준 추천 장소'
  $('#registration-placement').textContent = recommendation || '이 계절의 추천 장소가 없습니다.'
  if (editingId || actualLocationChosen) return
  const place = recommendation.replace(/ · (?:한낮 과열 확인|야간 냉기 피하기).*$/, '')
  const value = place ? locationOption(place) : ''
  ensureLocationOption(value)
  locationInput.value = value
}

function row(title, info, actionText, action) {
  const item = document.createElement('li')
  item.className = 'row'
  const text = document.createElement('div')
  const name = document.createElement('strong')
  name.textContent = title
  const details = document.createElement('span')
  details.className = 'meta'
  details.textContent = info
  text.append(name, details)
  const actions = document.createElement('div')
  actions.className = 'actions'
  actions.append(button(actionText, action, title))
  item.append(text, actions)
  return { item, text, actions }
}

function button(text, action, title) {
  const element = document.createElement('button')
  element.type = 'button'
  element.className = 'secondary'
  element.textContent = text
  element.setAttribute('aria-label', `${title} ${text}`)
  element.addEventListener('click', action)
  return element
}

function searchable(value) {
  return String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, '')
}

function visiblePage(entries, page, pager, onChange) {
  const total = Math.max(1, Math.ceil(entries.length / pageSize))
  const current = Math.min(page, total)
  const status = document.createElement('span')
  status.textContent = `${current} / ${total}`
  status.setAttribute('role', 'status')
  const previous = button('이전', () => onChange(current - 1), '페이지')
  const next = button('다음', () => onChange(current + 1), '페이지')
  previous.disabled = current === 1
  next.disabled = current === total
  pager.replaceChildren(...(total > 1 ? [previous, status, next] : []))
  return entries.slice((current - 1) * pageSize, current * pageSize)
}

function openDetail(plant) {
  const guide = careFor(plant)
  $('#detail-title').textContent = plant.name
  $('#detail-meta').textContent = plant.group ?? ''
  $('#care-heading').textContent = guide.title
  renderBeginnerCard($('#detail-beginner'), plant, findRecommendation(plant)?.profile)
  renderRootCard($('#detail-roots'), plant, findRecommendation(plant)?.profile)
  const items = { ...facetSummary(facetsFor(plant)), ...guide.items }
  const season = $('#season').value
  const placements = seasonalPlacementFor(findRecommendation(plant)?.profile)
  for (const name of season ? [season] : seasons) {
    if (placements[name]) items[`${name} 추천 재배 위치`] = placements[name]
  }
  if (season) items[`${season} 실내 관리 참고`] = seasonalCare[season]
  $('#care-guide').replaceChildren(...Object.entries(items).flatMap(([label, value]) => {
    const term = document.createElement('dt')
    const description = document.createElement('dd')
    term.textContent = label
    description.textContent = value
    return [term, description]
  }))
  const sourceLinks = climateSource().map(([label, url]) => {
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noreferrer'
    link.textContent = label
    return link
  })
  sourceLinks.push(externalLink(...toxicitySource), externalLink(...airSource))
  $('#care-source').replaceChildren(document.createTextNode(`참고 자료 · ${guide.source}${season ? ' · 계절별 공통 기준' : ''} · `),
    ...sourceLinks.flatMap((link, index) => index ? [document.createTextNode(' · '), link] : [link]))
  const detail = $('#plant-detail')
  $('#add-detail').onclick = () => {
    detail.close()
    openEditor(plant)
  }
  detail.showModal()
}

function renderCatalog() {
  const search = searchable($('#search').value)
  const entries = { indoor: indoorPlants, all: allCatalog, catalog: corePlants, extended: extraPlants, original: originals }[$('#source').value] ?? indoorPlants
  const filters = Object.fromEntries(facetSelects.map(([id, select]) => [id, select.value]))
  const active = Object.values(filters).filter(Boolean).length
  $('#filter-count').hidden = !active
  $('#filter-count').textContent = `${active}개 적용`
  const matches = entries.filter((plant) => (!category.value || plant.group === category.value) &&
    [plant.name, plant.scientific, plant.aliases].some((value) => searchable(value).includes(search)) &&
    (!active || matchesFacets(facetsFor(plant), filters)))
  const sort = $('#catalog-sort').value
  if (sort === 'name') matches.sort((first, second) => first.name.localeCompare(second.name, 'ko'))
  if (sort === 'easy' || sort === 'hard') {
    const direction = sort === 'easy' ? 1 : -1
    matches.sort((first, second) => direction * (facetsFor(first).difficulty - facetsFor(second).difficulty))
  }
  const season = $('#season').value
  $('#season-note').hidden = !season
  $('#season-note').textContent = season ? `${season} 관리 · ${seasonalCare[season]}` : ''
  $('#count').textContent = matches.length ? `${matches.length}개` : '검색 결과가 없습니다.'
  const view = visiblePage(matches, catalogPage, $('#catalog-pages'), (page) => {
    catalogPage = page
    renderCatalog()
    $('#count').scrollIntoView({ block: 'nearest' })
  })
  $('#catalog-list').replaceChildren(...view.map((plant) => {
    const info = [plant.group, ...facetTags(facetsFor(plant))].filter(Boolean).join(' · ')
    const { item, text } = row(plant.name, info, '관리 방법', () => openDetail(plant))
    const title = button(plant.name, () => openDetail(plant), '')
    title.className = 'plant-link'
    title.setAttribute('aria-label', `${plant.name} 상세`)
    text.firstElementChild.replaceWith(title)
    return item
  }))
}

function dueRoutines(plant) {
  return carePlans(plant).map((plan) => ({ ...plan, date: nextCareDate(plant, plan) }))
    .filter(({ date }) => date)
}

function remaining(date) {
  if (!date) return '간격 미설정'
  const days = (Date.parse(date) - Date.parse(today)) / 86_400_000
  return days === 0 ? `오늘 예정 · ${date}` : days > 0 ? `${days}일 남음 · ${date}` : `${-days}일 지남 · ${date}`
}

const tabs = [...$('#plant-tabs').querySelectorAll('[role=tab]')]
function selectTab(tab, focus = false) {
  for (const button of tabs) {
    const selected = button.dataset.tab === tab
    button.setAttribute('aria-selected', String(selected))
    button.tabIndex = selected ? 0 : -1
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected
    if (selected && focus) button.focus()
  }
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab.dataset.tab))
  tab.addEventListener('keydown', (event) => {
    const target = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key]
    if (target === undefined) return
    event.preventDefault()
    selectTab(tabs[target].dataset.tab, true)
  })
})

function findRecommendation(plant) {
  if (plant.guideId) return recommendationFor(plant)
  if (plant.scientific?.trim()) return recommendationFor(plant)
  const name = searchable(plant.name)
  const match = [...plants, ...originals, ...indoorPlants].find((entry) => searchable(entry.name) === name)
  return match ? recommendationFor(match) : null
}

function wateringAge(date) {
  if (!date) return '기록 없음'
  const elapsed = (Date.parse(today) - Date.parse(date)) / 86_400_000
  return `${elapsed === 0 ? '오늘' : `${elapsed}일 전`} · ${date}`
}

function waterDates(plant) {
  return routineDates(plant, 'water')
}

function setWatering(plant, recorded) {
  return setCompletion(plant, 'water', today, recorded)
}

function confirmWatering(plant) {
  const dialog = $('#confirm-water')
  dialog.returnValue = ''
  $('#confirm-water-message').textContent = `‘${plant.nickname || plant.name}’에 오늘 물을 준 것으로 기록할까요?`
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true })
    dialog.showModal()
  })
}

const checklists = [
  ['일일', 'day', [
    ['soil', '흙 상태 확인'], ['water', '물주기 완료']
  ]],
  ['주간', 'week', [
    ['drainage', '받침의 고인 물과 배수구 확인'], ['ventilation', '빛과 통풍 상태 확인']
  ]]
]

function checklistPeriods() {
  const monday = new Date(`${today}T00:00:00Z`)
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7)
  return { day: today, week: monday.toISOString().slice(0, 10), month: today.slice(0, 7) }
}

function renderChecklist(plant) {
  const periods = checklistPeriods()
  $('#care-checklist').replaceChildren(...checklists.map(([title, period, items]) => {
    const group = document.createElement('fieldset')
    const legend = document.createElement('legend')
    legend.textContent = `${title} · ${periods[period]}${period === 'week' ? ' 시작' : ''}`
    group.append(legend)
    for (const [id, labelText] of items) {
      if (id === 'water' && !carePlans(plant)[0].enabled) continue
      const label = document.createElement('label')
      label.className = 'care-checkbox'
      const input = document.createElement('input')
      input.type = 'checkbox'
      input.id = `task-${id}`
      const taskKey = `${periods[period]}:${id}`
      input.checked = id === 'water' ? waterDates(plant).includes(today) : Boolean(plant.checkedTasks?.[taskKey])
      input.addEventListener('change', async () => {
        if (id === 'water' && input.checked) {
          input.checked = false
          if (!await confirmWatering(plant)) return
          input.checked = true
        }
        const tasks = { ...plant.checkedTasks }
        if (input.checked) tasks[taskKey] = today
        else delete tasks[taskKey]
        const updated = id === 'water' ? setWatering(plant, input.checked) : { ...plant, checkedTasks: tasks }
        try {
          updateOwnedDetail(updated, input.checked ? '완료를 기록했습니다.' : '완료 기록을 취소했습니다.')
          document.getElementById(input.id)?.focus()
        } catch {
          input.checked = !input.checked
          $('#watering-status').textContent = '체크리스트를 저장할 수 없습니다.'
        }
      })
      label.append(input, labelText)
      group.append(label)
    }
    return group
  }))
}

let photoPlantId = null
let photoUrl = null
function clearPhotoPreview() {
  if (photoUrl) URL.revokeObjectURL(photoUrl)
  photoUrl = null
  $('#owned-photo').removeAttribute('src')
  $('#owned-photo').hidden = true
  $('#photo-empty').hidden = false
  $('#remove-photo').hidden = true
}

async function showPhoto(id) {
  const photo = await readPhoto(id)
  if (photoPlantId !== id) return
  clearPhotoPreview()
  if (!photo) return
  photoUrl = URL.createObjectURL(photo)
  $('#owned-photo').src = photoUrl
  $('#owned-photo').hidden = false
  $('#photo-empty').hidden = true
  $('#remove-photo').hidden = false
}

function updateOwnedDetail(plant, message) {
  persist(saved.map((entry) => entry.id === plant.id ? plant : entry), message)
  openOwnedDetail(plant)
  $('#watering-status').textContent = message
}

function renderRoutines(plant, plans) {
  const list = $('#routine-actions')
  const expanded = list.dataset.plant === plant.id ? new Set([...list.querySelectorAll('details[open]')].map((entry) => entry.dataset.task)) : new Set()
  list.dataset.plant = plant.id
  const active = plans.filter((plan) => plan.enabled)
  if (!active.length) {
    const empty = document.createElement('li')
    empty.textContent = '사용 중인 관리 항목이 없습니다. 항목·주기 설정에서 선택하세요.'
    list.replaceChildren(empty)
    return
  }
  list.replaceChildren(...active.map((plan) => {
    const dates = routineDates(plant, plan.id)
    const reviews = plant.careReviews?.[plan.id] ?? []
    const date = nextCareDate(plant, plan)
    const due = Boolean(date && date <= today)
    const recorded = dates.includes(today)
    const row = document.createElement('li')
    row.className = 'routine-entry'
    const title = document.createElement('strong')
    title.textContent = plan.title
    const sub = document.createElement('p')
    sub.className = 'meta'
    sub.textContent = `마지막 관리 ${dates.at(-1) ?? '기록 없음'} · ${plan.interval ? `${plan.interval}일마다` : '주기 미설정'}`
    const next = document.createElement('p')
    next.className = due ? 'due-text' : 'meta'
    next.textContent = date ? `${due ? '! ' : ''}${plan.check ? '다음 필요 여부 확인' : '다음 예정'} · ${remaining(date)}` : ''
    const details = document.createElement('details')
    details.dataset.task = plan.id
    details.open = expanded.has(plan.id)
    const summary = document.createElement('summary')
    summary.textContent = plan.check ? '필요 여부 확인·기록' : '관리 기록'
    const history = document.createElement('p')
    history.className = 'meta'
    history.textContent = dates.length ? `최근 완료 · ${dates.slice(-5).reverse().join(', ')}` : '완료 기록 없음'
    details.append(summary, history)
    const actions = document.createElement('div')
    actions.className = 'section-heading'
    const complete = button(recorded ? '오늘 완료 취소' : plan.check ? '실제로 작업함' : '오늘 완료', async () => {
      if (plan.id === 'photo') {
        selectTab('growth')
        $('#growth-form [name=photo]').focus()
        return
      }
      if (plan.id === 'water' && !recorded && !await confirmWatering(plant)) return
      try {
        updateOwnedDetail(setCompletion(plant, plan.id, today, !recorded),
          recorded ? `${plan.title} 완료를 취소했습니다.` : `${plan.title} 완료를 기록했습니다.`)
        $(`#${plan.id}-today`).focus()
      } catch {
        $('#watering-status').textContent = '완료 기록을 저장할 수 없습니다.'
      }
    }, plan.title)
    complete.id = `${plan.id}-today`
    if (plan.id === 'photo') {
      complete.textContent = '성장 사진 올리기'
      complete.setAttribute('aria-label', '성장 사진 올리기')
    }
    actions.append(complete)
    if (plan.check) {
      const tip = document.createElement('p')
      tip.textContent = plan.check
      const reviewed = reviews.includes(today)
      const review = button(reviewed ? '확인 기록 취소' : '확인함 · 이번에는 생략', () => {
        const dates = new Set(reviews)
        if (reviewed) dates.delete(today)
        else dates.add(today)
        try {
          updateOwnedDetail({ ...plant, careReviews: { ...plant.careReviews, [plan.id]: [...dates].sort() } },
            reviewed ? '확인 기록을 취소했습니다.' : '필요 여부 확인을 기록했습니다.')
          $(`#${plan.id}-review`).focus()
        } catch {
          $('#watering-status').textContent = '확인 기록을 저장할 수 없습니다.'
        }
      }, plan.title)
      review.id = `${plan.id}-review`
      actions.prepend(review)
      if (reviews.length) {
        const note = document.createElement('p')
        note.className = 'meta'
        note.textContent = `최근 확인 · ${reviews.at(-1)}`
        details.append(note)
      }
      details.append(tip, actions)
    } else {
      row.append(title, sub, next, actions, details)
      return row
    }
    row.append(title, sub, next, details)
    return row
  }))
}

function renderDashboard(plant, entries) {
  const plans = carePlans(plant)
  const allActivities = [
    ...[...plans, ...(plant.archivedCare ?? [])].flatMap(({ id, title }) => routineDates(plant, id).map((date) => [date, `${title} 완료`])),
    ...Object.entries(plant.checkedTasks ?? {}).flatMap(([key, date]) => {
      const id = key.split(':').at(-1)
      const match = checklists.flatMap(([, , tasks]) => tasks).find(([task]) => task === id)
      return match ? [[date, match[1]]] : []
    }),
    ...entries.map((entry) => [entry.date, '성장 기록 추가'])
  ].sort(([first], [second]) => second.localeCompare(first))
  const recent = allActivities.slice(0, 5)
  $('#dashboard-activity').replaceChildren(...(recent.length ? recent : [['', '아직 기록된 관리 활동이 없습니다.']]).map(([date, label]) => {
    const entry = document.createElement('li')
    entry.className = 'timeline-entry'
    const when = document.createElement('span')
    when.className = 'meta'
    when.textContent = date
    const action = document.createElement('strong')
    action.textContent = label
    entry.append(when, action)
    return entry
  }))
  const next = [
    ...dueRoutines(plant).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4)
      .map(({ title, date, check }) => [check ? `${title} 필요 여부 확인` : title, remaining(date), date <= today])
  ]
  if (!next.length) next.push(['관리 일정', '항목·주기 설정에서 간격을 지정할 수 있습니다.', false])
  $('#dashboard-next').replaceChildren(...next.map(([label, value, due]) => {
    const item = document.createElement('p')
    const caption = document.createElement('strong')
    caption.textContent = label
    const status = document.createElement('span')
    status.className = due ? 'due-text' : 'meta'
    status.textContent = due ? `! ${value}` : value
    item.append(caption, status)
    return item
  }))
  showDashboardTrend(entries, today.slice(0, 7))
}

function renderClimatePanel(plant) {
  const climate = climateFor(plant)
  const values = {
    '식물 유형': climate.label,
    '냉해 참고 기준': `${climate.minTemp}°C · ${climate.cold}`,
    '흙 건조 민감도': climate.soilDry,
    '건조한 공기 민감도': `${climate.airDry} · 습도 ${climate.humidityMin}% 미만이면 점검`,
    '추천 보호 장소': climate.place
  }
  $('#climate-overview').replaceChildren(...Object.entries(values).flatMap(([label, value]) => {
    const term = document.createElement('dt')
    const detail = document.createElement('dd')
    term.textContent = label
    detail.textContent = value
    return [term, detail]
  }))
  const seasonInput = $('#climate-season')
  const showSeason = () => { $('#climate-season-note').textContent = climate.seasons[seasonInput.value] }
  seasonInput.onchange = showSeason
  seasonInput.value = seasonInput.value || 'spring'
  showSeason()
  const check = plant.environmentCheck ?? {}
  $('#environment-temperature').value = check.temperature ?? ''
  $('#environment-humidity').value = check.humidity ?? ''
  $('#environment-soil').value = check.soil ?? 'unknown'
  const results = $('#environment-result')
  results.replaceChildren()
  $('#evaluate-environment').onclick = () => {
    const temperature = $('#environment-temperature').value === '' ? null : Number($('#environment-temperature').value)
    const humidity = $('#environment-humidity').value === '' ? null : Number($('#environment-humidity').value)
    const soil = $('#environment-soil').value
    const advice = []
    if (temperature !== null && temperature < climate.minTemp) {
      advice.push(`저온 주의: 입력한 ${temperature}°C가 기본 기준 ${climate.minTemp}°C보다 낮습니다. ${climate.place}`)
    } else if (temperature !== null) {
      advice.push(`온도: 입력한 ${temperature}°C는 기본 저온 기준(${climate.minTemp}°C) 이상입니다. 서리와 찬바람도 확인하세요.`)
    }
    if (humidity !== null && humidity < climate.humidityMin) {
      advice.push(`공기 건조 주의: 습도 ${humidity}%입니다. 민감도는 ${climate.airDry}입니다. 주변 습도를 높이거나 습도 조절이 되는 공간을 검토하세요. 온실도 실제 습도를 확인하세요.`)
    } else if (humidity !== null) {
      advice.push(`공기 습도: 입력한 ${humidity}%는 참고 기준 ${climate.humidityMin}% 이상입니다.`)
    }
    if (soil === 'dry') advice.push(climate.soilDry.includes('약함')
      ? `흙이 말랐고 건조 민감도는 ${climate.soilDry}입니다. 흙과 배수 상태를 확인해 물을 주세요. 흙 건조만으로 온실 이동을 권하지는 않습니다.`
      : `흙이 말랐습니다. 토양 건조 민감도는 ${climate.soilDry}입니다. 뿌리 상태와 생장기를 확인하고 필요할 때 관수하세요.`)
    if (soil === 'wet') advice.push('흙이 젖어 있습니다. 추가 관수는 미루고 배수구와 받침의 고인 물을 확인하세요.')
    if (!advice.length) advice.push('온도·습도·흙 상태를 입력하면 현재 조건에 맞는 기본 권장을 보여줍니다.')
    try {
      updateOwnedDetail({ ...plant, environmentCheck: { temperature: $('#environment-temperature').value, humidity: $('#environment-humidity').value, soil } }, '환경 점검 결과를 저장했습니다.')
      selectTab('climate')
      results.replaceChildren(...advice.map((message) => {
        const item = document.createElement('li')
        item.className = 'routine-entry'
        item.textContent = message
        return item
      }))
    } catch {
      $('#watering-status').textContent = '환경 점검 결과를 저장하지 못했습니다.'
    }
  }
  const links = climateSource().map(([label, url]) => {
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noreferrer'
    link.textContent = label
    return link
  })
  $('#climate-sources').replaceChildren(...links.flatMap((link, index) => index ? [document.createTextNode(' · '), link] : [link]))
}

function externalLink(label, url) {
  const link = document.createElement('a')
  link.href = url
  link.target = '_blank'
  link.rel = 'noreferrer'
  link.textContent = label
  return link
}

function element(tag, text, className) {
  const node = document.createElement(tag)
  if (text != null) node.textContent = text
  if (className) node.className = className
  return node
}

function beginnerBadges(info) {
  const badges = element('p', null, 'badges')
  badges.append(element('span', `난이도 ${info.difficultyLabel}`, `badge level-${info.difficulty}`),
    element('span', info.toxicLabel, `badge ${info.toxic === true ? 'warn' : info.toxic === false ? 'safe' : ''}`))
  return badges
}

function renderBeginnerCard(container, plant, profile) {
  const info = beginnerInfo(plant, profile, today)
  const tip = element('p', null, 'key-tip')
  tip.append(element('strong', '핵심 한 줄 팁 '), info.tip)
  container.replaceChildren(beginnerBadges(info), tip, element('p', info.toxicNote, 'meta'),
    ...(info.estimated ? [element('p', '난이도는 빛·습도·식물 유형 자료로 추정한 값이에요.', 'meta')] : []))
  return info
}

function rootPicture(info) {
  const label = info.soilless ? '흙 없이 사는 식물의 짧은 뿌리 그림' : `화분 단면 그림: ${rootForms[info.form][1]}, ${rootDepths[info.depth][1]}`
  const picture = svg('svg', { viewBox: '0 0 160 130', role: 'img', 'aria-label': label, class: 'root-picture' })
  if (!info.soilless) {
    picture.append(svg('path', { d: 'M28 42 L132 42 L116 126 L44 126 Z', class: 'root-pot' }),
      svg('path', { d: 'M34 50 L126 50 L112.5 121 L47.5 121 Z', class: 'root-soil' }))
  }
  picture.append(svg('path', { d: 'M80 50 L80 16', class: 'root-stem' }),
    svg('path', { d: 'M80 30 Q58 28 52 10 Q74 10 80 30 Z M80 30 Q102 28 108 10 Q86 10 80 30 Z M80 18 Q72 8 80 0 Q88 8 80 18 Z', class: 'root-leaf' }))
  if (info.soilless) picture.append(...['M80 50 q-8 6 -10 16', 'M80 50 q1 8 0 18', 'M80 50 q8 6 10 16'].map((d) => svg('path', { d, class: 'root-line', 'stroke-width': 2 })))
  else picture.append(...rootShapes(info).map(([tag, attributes]) => svg(tag, attributes)))
  return picture
}

function renderRootCard(container, plant, profile) {
  const info = rootInfo(plant, profile)
  const heading = element('h3', '뿌리 이야기')
  const facts = element('dl', null, 'root-facts')
  const wetClass = { weak: 'warn', mid: 'level-2', strong: 'safe' }[info.wet]
  const rows = [
    ['뿌리 모양', rootForms[info.form][0],
      info.soilless ? '나무나 바위에 몸을 붙잡는 용도로만 쓰는 짧은 뿌리예요. 물과 양분은 잎으로 마셔요.' : rootForms[info.form][2]],
    ...(info.soilless ? [] : [
      ['뻗는 깊이', rootDepths[info.depth][0], rootDepths[info.depth][2]],
      ['과습', rootWets[info.wet][0], rootWets[info.wet][2], wetClass],
      ['분갈이', rootRepots[info.repot][0], '']
    ])
  ]
  for (const [term, value, explain, tone] of rows) {
    const description = element('dd')
    description.append(element('span', value, `badge ${tone ?? ''}`), ...(explain ? [element('p', explain)] : []))
    facts.append(element('dt', term), description)
  }
  const top = element('div', null, 'root-top')
  top.append(rootPicture(info), facts)
  const parts = [heading, top]
  if (info.note) {
    const note = element('p', null, 'key-tip')
    note.append(element('strong', '이 식물의 뿌리 포인트 '), info.note)
    parts.push(note)
  }
  const actions = element('ul', null, 'root-actions')
  for (const [title, text] of rootActions(info, rootNeed(plant, waterNeed(plant, profile, today), waterNeed(plant, profile, '2026-04-15')))) {
    const item = element('li')
    item.append(element('strong', title), element('span', text))
    actions.append(item)
  }
  parts.push(element('h4', '이렇게 해 주세요'), actions)

  const health = element('details')
  const compare = element('dl', null, 'root-health')
  compare.append(element('dt', '건강한 뿌리'), element('dd', rootHealth.good), element('dt', '썩은 뿌리'), element('dd', rootHealth.bad),
    element('dt', '썩었다면'), element('dd', rootHealth.rescue))
  const signs = element('ul')
  signs.append(...rootHealth.signs.map((text) => element('li', text)))
  health.append(element('summary', '뿌리가 건강한지 확인하는 법'), compare, element('p', '화분을 엎지 않고도 알 수 있는 신호', 'root-subtitle'), signs)

  const words = element('details')
  const glossary = element('dl', null, 'root-health')
  glossary.append(...rootWords.flatMap(([word, text]) => [element('dt', word), element('dd', text)]))
  words.append(element('summary', '직근성·천근성이 무슨 뜻인가요?'), glossary, element('p', rootWordsNote))

  const links = (entries) => {
    const list = element('ul', null, 'root-links')
    list.append(...entries.map(([label, url, text]) => {
      const item = element('li')
      item.append(externalLink(label, url), element('span', text))
      return item
    }))
    return list
  }
  const references = info.refs.length ? [element('h4', '이 식물의 뿌리를 설명한 자료'), links(info.refs)] : []
  const guides = element('details')
  guides.append(element('summary', '뿌리 설명이 잘 된 사이트'), links(rootGuides))
  const source = element('p', `화분에서 키울 때를 기준으로 정리한 참고값이에요. ${info.estimated ? '이 식물의 뿌리 자료가 없어 식물 유형으로 추정했어요.'
    : info.refs.length ? '위 자료에 없는 항목은 원예 일반 지식으로 채웠어요.' : '이 식물만 따로 설명한 자료는 아직 확인하지 못해 원예 일반 지식으로 정리했어요.'}`, 'meta')
  container.replaceChildren(...parts, ...references, health, words, guides, source)
}

function renderFirstMonth(plant) {
  const card = $('#first-month-card')
  const day = plantDay(plant.registeredDate, today)
  card.hidden = day === null || day < 0 || day > 30
  if (card.hidden) return
  const done = plant.firstMonth ?? {}
  $('#first-month-day').textContent = `${day + 1}일째`
  const count = firstMonthSteps.filter(({ id }) => done[id]).length
  $('#first-month-progress').textContent = `새 환경에 적응하는 첫 한 달 동안 할 일이에요. 완료 ${count}/${firstMonthSteps.length}`
  $('#first-month-steps').replaceChildren(...firstMonthSteps.map((step) => {
    const item = element('li', null, `first-month-step${day >= step.from && day <= step.to ? ' now' : ''}${done[step.id] ? ' done' : ''}`)
    const label = element('label', null, 'care-checkbox')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.id = `first-${step.id}`
    input.checked = Boolean(done[step.id])
    input.addEventListener('change', () => {
      const next = { ...done }
      if (input.checked) next[step.id] = today
      else delete next[step.id]
      try {
        updateOwnedDetail({ ...plant, firstMonth: next }, input.checked ? `‘${step.title}’을 완료했습니다.` : `‘${step.title}’ 완료를 취소했습니다.`)
        document.getElementById(input.id)?.focus()
      } catch {
        input.checked = !input.checked
      }
    })
    label.append(input, step.title)
    const when = day >= step.from && day <= step.to ? '지금 할 일' : day > step.to ? '지난 단계' : `${step.from + 1}일째부터`
    item.append(label, element('span', `${step.from + 1}~${step.to + 1}일째 · ${when}`, 'meta'), element('p', step.text))
    return item
  }))
}

function renderWateringCheck(plant, profile) {
  const method = soilMethod(waterNeed(plant, profile, today))
  $('#watering-method-title').textContent = method.title
  $('#watering-method').textContent = method.how
  const state = plant.soilChecks?.[today]
  const waterPlan = carePlans(plant)[0]
  const due = waterPlan.enabled && nextCareDate(plant, waterPlan) && nextCareDate(plant, waterPlan) <= today
  $('#soil-buttons').replaceChildren(...soilStates.map(([id, label]) => {
    const choice = button(label, () => {
      const checks = Object.fromEntries(Object.entries(plant.soilChecks ?? {}).filter(([date]) => date >= addDays(today, -60)))
      checks[today] = id
      try {
        updateOwnedDetail({ ...plant, soilChecks: checks }, '오늘 흙 상태를 기록했습니다.')
        $(`#soil-${id}`)?.focus()
      } catch {
        $('#watering-status').textContent = '흙 상태를 저장할 수 없습니다.'
      }
    }, '흙 상태')
    choice.id = `soil-${id}`
    choice.setAttribute('aria-pressed', String(state === id))
    choice.setAttribute('aria-label', `흙이 ${label}`)
    return choice
  }))
  const watered = routineDates(plant, 'water').includes(today)
  let result = state ? method[state] : '흙을 확인한 뒤 상태를 골라 주세요.'
  if (state === 'wet' && due) result += ' 오늘 물주기 예정이지만 미루는 것이 좋아요.'
  if (state === 'dry' && watered) result = '오늘 물주기를 이미 기록했어요.'
  $('#soil-result').textContent = result
  $('#soil-result').className = `soil-result ${state ?? ''}`
  const water = $('#soil-water')
  water.hidden = state !== 'dry' || watered || !waterPlan.enabled
  water.onclick = async () => {
    if (!await confirmWatering(plant)) return
    try {
      updateOwnedDetail(setCompletion(plant, 'water', today, true), '물주기 완료를 기록했습니다.')
      $('#soil-result').focus?.()
    } catch {
      $('#watering-status').textContent = '완료 기록을 저장할 수 없습니다.'
    }
  }
  $('#watering-basics').replaceChildren(...wateringBasics.map((text) => element('li', text)))
}

function addDays(date, days) {
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

let diagnosisSymptom = ''
function renderDiagnosePlants() {
  const select = $('#diagnose-plant')
  const current = select.value
  select.replaceChildren(new Option('선택 안 함', ''), ...saved.map((plant) => new Option(plant.nickname ? `${plant.nickname} · ${plant.name}` : plant.name, plant.id)))
  select.value = saved.some(({ id }) => id === current) ? current : ''
}

function renderDiagnosis() {
  $('#symptom-list').replaceChildren(...symptoms.map((symptom) => {
    const choice = button(symptom.title, () => {
      diagnosisSymptom = symptom.id
      renderDiagnosis()
      $(`#symptom-${symptom.id}`).focus()
      $('#diagnose-result').scrollIntoView({ block: 'nearest' })
    }, '증상')
    choice.id = `symptom-${symptom.id}`
    choice.setAttribute('aria-label', symptom.title)
    choice.setAttribute('aria-pressed', String(diagnosisSymptom === symptom.id))
    return choice
  }))
  const plant = saved.find(({ id }) => id === $('#diagnose-plant').value)
  const result = diagnosisSymptom ? diagnose(diagnosisSymptom, plant, { profile: plant && findRecommendation(plant)?.profile, today }) : null
  if (!result) {
    $('#diagnose-result').replaceChildren(element('p', '증상을 하나 골라 주세요.', 'meta'))
    return
  }
  const nodes = [element('h2', result.symptom.title)]
  if (result.symptom.urgent) nodes.push(element('p', '빨리 조치할수록 살릴 가능성이 높아요. 다른 화분과 떨어뜨려 두세요.', 'due-text'))
  if (plant && result.hints.length) {
    const hints = element('ul', null, 'diagnose-hints')
    hints.append(...result.hints.map((hint) => element('li', hint)))
    nodes.push(element('h3', `‘${plant.nickname || plant.name}’ 기록으로 본 참고`), hints)
  }
  nodes.push(element('h3', '가능성이 높은 원인부터 확인하세요'))
  const list = element('ol', null, 'diagnose-causes')
  list.append(...result.causes.map((cause) => {
    const item = element('li', null, 'routine-entry')
    const check = element('p')
    check.append(element('strong', '확인해 보세요 · '), cause.check)
    const fix = element('p')
    fix.append(element('strong', '이렇게 해 보세요 · '), cause.fix)
    item.append(element('strong', cause.name, 'cause-name'), check, fix)
    const pestId = causeToPest[cause.id]
    if (pestId) {
      const more = button('병해충 도감에서 자세히', () => openPest(pestId), cause.name)
      more.classList.add('small-button')
      item.append(more)
    }
    return item
  }))
  nodes.push(list)
  if (plant) {
    const actions = element('div', null, 'section-heading')
    actions.append(button('오늘 상태 메모에 기록', () => {
      const notes = { ...plant.conditionNotes }
      const entry = `증상: ${result.symptom.title}`
      notes[today] = notes[today]?.includes(entry) ? notes[today] : [notes[today], entry].filter(Boolean).join(' / ')
      try {
        persist(saved.map((item) => item.id === plant.id ? { ...item, conditionNotes: notes } : item), '상태 메모에 증상을 기록했습니다.')
        $('#diagnose-status').textContent = '오늘 상태 메모에 기록했습니다.'
      } catch {
        $('#diagnose-status').textContent = '상태 메모를 저장할 수 없습니다.'
      }
    }, plant.nickname || plant.name), button('화분 상세로 이동', () => goToPlant(plant.id), plant.nickname || plant.name))
    nodes.push(actions, element('p', '', 'meta'))
    nodes.at(-1).id = 'diagnose-status'
    nodes.at(-1).setAttribute('role', 'status')
  }
  nodes.push(element('p', '여러 원인이 겹칠 수 있어요. 한 번에 하나씩 바꾸고 1~2주 지켜보세요. 증상이 퍼지면 가까운 화원이나 농업기술센터에 사진을 보여 주세요.', 'meta'))
  $('#diagnose-result').replaceChildren(...nodes)
}
$('#diagnose-plant').addEventListener('change', renderDiagnosis)

const recommendChoices = { light: 'medium', care: 'weekly', pets: 'none', kind: 'any' }
const recommendStep = 12
let recommendShown = recommendStep
function renderRecommend() {
  for (const [key, options] of Object.entries(recommendQuestions)) {
    const group = $(`#recommend-${key}`)
    group.replaceChildren(...options.map(([value, label]) => {
      const wrapper = element('label', null, 'choice')
      const input = document.createElement('input')
      input.type = 'radio'
      input.name = `recommend-${key}`
      input.value = value
      input.checked = recommendChoices[key] === value
      input.addEventListener('change', () => {
        recommendChoices[key] = value
        recommendShown = recommendStep
        showRecommendations()
      })
      wrapper.append(input, label)
      return wrapper
    }))
  }
  showRecommendations()
}

function showRecommendations() {
  const results = recommendPlants(indoorPlants, { ...recommendChoices, easyOnly: $('#recommend-easy').checked }, (plant) => plant, today)
  const shown = results.slice(0, recommendShown)
  $('#recommend-count').textContent = results.length ? `조건에 맞는 식물 ${results.length}개 · 잘 맞는 순서로 ${shown.length}개 표시` : '조건에 맞는 식물이 없어요. 빛이나 돌봄 조건을 바꿔 보세요.'
  const more = $('#recommend-more')
  more.hidden = shown.length >= results.length
  more.textContent = `더 보기 (${results.length - shown.length}개 남음)`
  $('#recommend-list').replaceChildren(...shown.map(({ plant, info, reasons }) => {
    const item = element('li', null, 'recommend-item')
    const title = button(plant.name, () => openDetail(plant), '')
    title.className = 'plant-link recommend-name'
    title.setAttribute('aria-label', `${plant.name} 관리 방법`)
    const why = element('ul', null, 'reasons')
    why.append(...reasons.map((reason) => element('li', reason)))
    const tip = element('p', null, 'key-tip')
    tip.append(element('strong', '핵심 팁 '), info.tip)
    const actions = element('div', null, 'section-heading')
    actions.append(button('내 식물에 추가', () => openEditor(plant), plant.name), button('관리 방법', () => openDetail(plant), plant.name))
    item.append(title, beginnerBadges(info), why, tip, actions)
    return item
  }))
  $('#recommend-source').replaceChildren(document.createTextNode('빛 조건 · 농사로 실내정원용 식물 자료 · 독성 · '), externalLink(...toxicitySource),
    document.createTextNode(' · 독성 자료가 확인되지 않은 식물은 반려동물이 있을 때 추천에서 뺍니다.'))
}
$('#recommend-easy').addEventListener('change', () => {
  recommendShown = recommendStep
  showRecommendations()
})
$('#recommend-more').addEventListener('click', () => {
  const first = recommendShown
  recommendShown += recommendStep
  showRecommendations()
  $('#recommend-list').children[first]?.querySelector('button')?.focus()
})

const statusLabels = { now: '지금 할 때', ok: '괜찮아요', wait: '미루세요', later: '적기 아님', rest: '쉬는 시기' }
function renderSeasonTasks(plant) {
  $('#season-tasks').replaceChildren(...seasonalTasks(plant, today).map((task) => {
    const item = element('li', null, 'routine-entry season-task')
    const head = element('p')
    head.append(element('strong', `${task.title} `), element('span', statusLabels[task.status], `badge ${task.status === 'now' ? 'warn' : task.status === 'ok' ? 'safe' : ''}`))
    item.append(head, element('p', task.text), element('p', `마지막 ${task.title} · ${task.last ?? '기록 없음'}`, 'meta'))
    if (['now', 'ok'].includes(task.status)) {
      const done = routineDates(plant, task.id).includes(today)
      const action = button(done ? '오늘 기록 취소' : task.id === 'repot' ? '오늘 분갈이했어요' : '오늘 비료 줬어요', () => {
        try {
          updateOwnedDetail(setCompletion(plant, task.id, today, !done), done ? `${task.title} 기록을 취소했습니다.` : `${task.title} 완료를 기록했습니다.`)
          $(`#season-${task.id}`)?.focus()
        } catch {
          $('#watering-status').textContent = '기록을 저장할 수 없습니다.'
        }
      }, task.title)
      action.id = `season-${task.id}`
      item.append(action)
    }
    return item
  }))
}

function renderDiary() {
  const { streak, badges } = diaryBadges(saved, today)
  $('#diary-streak').textContent = streak.current ? `🔥 ${streak.current}일 연속 기록 중` : '오늘 기록을 시작해 보세요'
  const earned = badges.filter(({ earned }) => earned).length
  $('#diary-summary').textContent = `${streak.today ? '오늘도 기록했어요. ' : '물주기, 흙 확인, 상태 메모 중 하나만 기록해도 연속 기록이 이어져요. '}최고 연속 ${streak.best}일 · 기록한 날 ${streak.total}일 · 배지 ${earned}/${badges.length}`
  $('#badge-list').replaceChildren(...badges.map((badge) => {
    const item = element('li', null, `badge-item${badge.earned ? ' earned' : ''}`)
    item.append(element('span', badge.earned ? badge.icon : '🔒', 'badge-icon'), element('strong', badge.title), element('span', badge.text, 'meta'))
    item.setAttribute('aria-label', `${badge.title} ${badge.earned ? '획득' : '아직 획득 전'} · ${badge.text}`)
    return item
  }))
}

function readStore(name, fallback) {
  try {
    return JSON.parse(localStorage.getItem(name) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
function writeStore(name, value) {
  try {
    localStorage.setItem(name, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

const vacationKey = 'plant-fit.vacation.v1'
let trip = readStore(vacationKey, null)
function renderVacationBanner() {
  const banner = $('#vacation-banner')
  const phase = tripPhase(trip, today)
  const until = trip?.start ? Math.round((Date.parse(trip.start) - Date.parse(today)) / 86_400_000) : 0
  banner.hidden = phase === 'none' || (phase === 'before' && until > 7)
  banner.textContent = phase === 'before' ? `🧳 ${until}일 뒤 출발해요 · 떠나기 전 준비 목록 보기`
    : phase === 'away' ? `🧳 휴가 중이에요 · ${trip.end}에 돌아오면 확인할 것 보기` : '🏠 돌아오셨네요 · 화분 확인 목록 보기'
}

function vacationChecks(title, items, group) {
  const box = element('section', null, 'dashboard-card vacation-group')
  box.append(element('h3', title))
  for (const [id, text] of items) {
    const label = element('label', null, 'care-checkbox')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.id = `trip-${group}-${id}`
    input.checked = Boolean(trip?.[group]?.[id])
    input.addEventListener('change', () => {
      trip = { ...trip, [group]: { ...trip?.[group], [id]: input.checked } }
      writeStore(vacationKey, trip)
    })
    label.append(input, text)
    box.append(label)
  }
  return box
}

function renderVacation() {
  $('#vacation-start').value = trip?.start ?? ''
  $('#vacation-end').value = trip?.end ?? ''
  $('#vacation-start').min = today
  const days = tripLength(trip)
  const phase = tripPhase(trip, today)
  renderVacationBanner()
  if (!days) {
    $('#vacation-status').textContent = '떠나는 날과 돌아오는 날을 넣고 저장하세요.'
    $('#vacation-plan').replaceChildren()
    return
  }
  $('#vacation-status').textContent = `${trip.start} ~ ${trip.end} · ${days}일 동안 집을 비워요. ${
    { before: '떠나기 전 준비를 확인하세요.', away: '지금은 휴가 중이에요.', back: '돌아오셨네요. 아래 확인 목록을 살펴보세요.', none: '' }[phase]}`
  const list = vacationChecklist(trip)
  const perPlant = element('section', null, 'dashboard-card vacation-group')
  perPlant.append(element('h3', `화분별 준비 (${days}일 기준)`))
  if (!saved.length) perPlant.append(element('p', '등록한 화분이 없어요.', 'meta'))
  const plantList = element('ul', null, 'rows')
  plantList.append(...saved.map((plant) => {
    const plan = vacationPlan(waterNeed(plant, findRecommendation(plant)?.profile, trip.start), days)
    const item = element('li', null, 'routine-entry')
    const head = element('p')
    head.append(element('strong', `${plant.nickname || plant.name} `), element('span', { ok: '혼자 괜찮아요', prep: '준비 필요', help: '도움 필요' }[plan.level], `badge ${plan.level === 'help' ? 'warn' : plan.level === 'ok' ? 'safe' : 'level-2'}`))
    item.append(head, element('p', plan.text))
    return item
  }))
  perPlant.append(plantList)
  const sections = [vacationChecks('떠나기 전 공통 준비', list.before, 'before'), perPlant, vacationChecks('돌아와서 확인할 것', list.after, 'after')]
  if (phase === 'back' || phase === 'away') sections.unshift(sections.pop())
  $('#vacation-plan').replaceChildren(...sections)
}
$('#vacation-save').addEventListener('click', () => {
  const start = $('#vacation-start').value
  const end = $('#vacation-end').value
  if (!start || !end || end < start) {
    $('#vacation-status').textContent = '돌아오는 날은 떠나는 날과 같거나 뒤여야 해요.'
    return
  }
  trip = { start, end, before: trip?.start === start ? trip.before : {}, after: trip?.end === end ? trip.after : {} }
  if (!writeStore(vacationKey, trip)) $('#message').textContent = '휴가 일정을 저장할 수 없습니다.'
  renderVacation()
})
$('#vacation-clear').addEventListener('click', () => {
  trip = null
  try { localStorage.removeItem(vacationKey) } catch {}
  renderVacation()
  $('#vacation-status').textContent = '휴가 모드를 껐습니다.'
})

const buyingKey = 'plant-fit.buying.v1'
let buyingChecks = readStore(buyingKey, {})
function renderBuying() {
  const total = buyingGuide.flatMap(([, items]) => items).length
  const update = () => {
    const count = Object.values(buyingChecks).filter(Boolean).length
    $('#buying-result').textContent = count === total ? `${total}개 모두 확인했어요. 건강한 식물로 보여요!` : `${count}/${total} 확인 · 체크하지 못한 항목이 많으면 다른 화분도 살펴보세요.`
    $('#buying-result').className = `soil-result ${count === total ? 'dry' : ''}`
  }
  $('#buying-checklist').replaceChildren(...buyingGuide.map(([title, items]) => {
    const group = element('fieldset', null, 'buying-group')
    group.append(element('legend', title))
    for (const [id, text] of items) {
      const label = element('label', null, 'care-checkbox')
      const input = document.createElement('input')
      input.type = 'checkbox'
      input.id = `buy-${id}`
      input.checked = Boolean(buyingChecks[id])
      input.addEventListener('change', () => {
        buyingChecks = { ...buyingChecks, [id]: input.checked }
        writeStore(buyingKey, buyingChecks)
        update()
      })
      label.append(input, text)
      group.append(label)
    }
    return group
  }))
  $('#buying-tips').replaceChildren(...buyingTips.map((tip) => element('li', tip)))
  update()
}
$('#buying-reset').addEventListener('click', () => {
  buyingChecks = {}
  writeStore(buyingKey, buyingChecks)
  renderBuying()
})

const labelKey = 'plant-fit.site-url.v1'
let labelOnly = null
let labelSelection = null
function defaultSiteUrl() {
  const local = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname)
  return /^https?:$/.test(location.protocol) && !local ? `${location.origin}${location.pathname}` : ''
}
function renderLabels() {
  const base = $('#label-base')
  if (document.activeElement !== base) base.value = readStore(labelKey, '') || defaultSiteUrl()
  if (labelOnly) {
    labelSelection = new Set([labelOnly])
    labelOnly = null
  }
  if (!labelSelection) labelSelection = new Set(saved.map(({ id }) => id))
  const valid = Boolean(plantUrl(base.value.trim(), 'x'))
  $('#label-base-note').textContent = valid
    ? 'QR은 이 주소의 화분 상세로 연결돼요. 지금은 기록이 브라우저마다 따로 저장되므로, 휴대폰에서도 같은 화분이 보이려면 서버 저장이 함께 준비되어야 해요.'
    : '사이트를 도메인에 올린 뒤 그 주소를 넣으면 QR이 만들어져요. 지금처럼 이 컴퓨터에서 파일이나 실행 파일로 열면 휴대폰이 접속할 수 없어서, 주소 없이 이름과 관리 팁만 인쇄돼요.'
  $('#label-plants').replaceChildren(...(saved.length ? saved.map((plant) => {
    const wrapper = element('label', null, 'choice')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.checked = labelSelection.has(plant.id)
    input.addEventListener('change', () => {
      if (input.checked) labelSelection.add(plant.id)
      else labelSelection.delete(plant.id)
      renderLabelSheet()
    })
    wrapper.append(input, plant.nickname || plant.name)
    return wrapper
  }) : [element('p', '등록한 화분이 없어요.', 'meta')]))
  renderLabelSheet()
}
function renderLabelSheet() {
  const base = $('#label-base').value.trim()
  const chosen = saved.filter(({ id }) => labelSelection?.has(id))
  $('#label-print').disabled = !chosen.length
  $('#label-sheet').replaceChildren(...chosen.map((plant) => {
    const profile = findRecommendation(plant)?.profile
    const info = beginnerInfo(plant, profile, today)
    const label = element('article', null, 'plant-label')
    const text = element('div', null, 'label-text')
    text.append(element('strong', plant.nickname || plant.name, 'label-name'))
    if (plant.nickname) text.append(element('span', plant.name, 'meta'))
    text.append(element('span', `난이도 ${info.difficultyLabel} · ${soilMethod(waterNeed(plant, profile, today)).title}`, 'label-meta'), element('span', info.tip, 'label-tip'))
    const code = element('div', null, 'label-qr')
    const url = plantUrl(base, plant.id)
    if (url && globalThis.qrcode) {
      const qr = globalThis.qrcode(0, 'M')
      qr.addData(url)
      qr.make()
      code.innerHTML = qr.createSvgTag({ cellSize: 3, margin: 1, scalable: true })
      code.querySelector('svg')?.setAttribute('aria-label', `${plant.nickname || plant.name} 화분 상세 QR`)
      code.dataset.url = url
    } else {
      code.append(element('span', 'QR\n사이트 주소 필요', 'meta'))
    }
    label.append(text, code)
    return label
  }))
}
$('#label-base').addEventListener('input', () => {
  writeStore(labelKey, $('#label-base').value.trim())
  renderLabels()
})
$('#label-print').addEventListener('click', () => window.print())

function openOwnedDetail(plant) {
  const dialog = $('#owned-detail')
  const opening = !dialog.open
  detailPlantId = plant.id
  const recommend = findRecommendation(plant)
  const placements = plant.seasonalLocations ?? seasonalPlacementFor(recommend?.profile)
  const currentSeason = seasonForDate(today)
  const plans = carePlans(plant)
  $('#owned-detail-title').textContent = plant.nickname || plant.name
  renderBeginnerCard($('#beginner-summary'), plant, recommend?.profile)
  renderRootCard($('#owned-roots'), plant, recommend?.profile)
  $('#open-diagnose').onclick = () => {
    renderDiagnosePlants()
    $('#diagnose-plant').value = plant.id
    location.hash = '#diagnose'
  }
  renderFirstMonth(plant)
  renderWateringCheck(plant, recommend?.profile)
  renderSeasonTasks(plant)
  renderPlantSeason(plant)
  renderWeatherFill()
  renderWaterAnalysis(plant, recommend?.profile)
  $('#open-label').onclick = () => {
    labelOnly = plant.id
    location.hash = '#labels'
  }
  $('#owned-detail-meta').textContent = [plant.nickname && plant.name, labelForPlace(plant.actualPlace)].filter(Boolean).join(' · ')
  const items = {
    '최근 물주기': wateringAge(plant.lastWateredDate),
    '식물 등록일': plant.registeredDate || '미입력',
    '사용 중인 관리 항목': plans.filter(({ enabled }) => enabled).map(({ title }) => title).join(' · ') || '없음',
    '실제 재배 위치': labelForPlace(plant.actualPlace) || '미지정',
    '물주기 기준': (plant.wateringRule ?? recommend?.wateringRule) || '미입력',
    '계절별 관리': (plant.seasonalRule ?? recommend?.seasonalRule) || '미입력',
    '추천 장소': (plant.recommendedPlace ?? recommend?.recommendedPlace) || '미입력'
  }
  if (recommend?.profile) {
    items['참고 광량'] = recommend.profile.light || '자료 없음'
    const examples = lightExamples(recommend.profile.light)
    if (examples) items['밝기 쉽게 보기'] = examples
    items['겨울 최저온도'] = recommend.profile.winter || '자료 없음'
    items['공중 습도'] = recommend.profile.humidity || '자료 없음'
  }
  for (const season of seasons) items[`${season} 추천 재배 위치`] = placements[season] || '미설정'
  const entries = [...(plant.growthEntries ?? [])].sort((first, second) => first.date.localeCompare(second.date))
  const latestHeight = entries.findLast((entry) => entry.height != null)
  const latestFruit = entries.findLast((entry) => entry.fruit != null)
  $('#plant-snapshot').replaceChildren(
    metric('최근 물주기', items['최근 물주기']),
    metric('다음 물주기', plans[0].enabled ? remaining(nextCareDate(plant, plans[0])) : '사용 안 함'),
    metric('최근 높이', latestHeight ? `${latestHeight.height}cm · ${latestHeight.date}` : '측정 없음'),
    metric('최근 열매 수', latestFruit ? `${latestFruit.fruit}개 · ${latestFruit.date}` : '기록 없음'),
    metric('오늘 상태 메모', plant.conditionNotes?.[today] || '기록 없음'),
    metric(`${currentSeason} 추천 재배 위치`, placements[currentSeason] || '미설정')
  )
  renderDashboard(plant, entries)
  conditionFields.forEach((field, index) => {
    const value = String(plant.conditions?.[index] ?? '')
    if (value) items[field.parentElement.firstChild.textContent] = [...field.options].find((option) => option.value === value)?.textContent ?? value
  })
  $('#owned-care-guide').replaceChildren(...Object.entries(items).flatMap(([label, value]) => {
    const term = document.createElement('dt')
    const content = document.createElement('dd')
    term.textContent = label
    content.textContent = value
    return [term, content]
  }))
  $('#owned-care-source').textContent = recommend ? `기본 추천 자료 · ${recommend.source}` : '확인된 종별 추천값이 없습니다. 관리 내용을 직접 입력할 수 있습니다.'
  renderClimatePanel(plant)
  $('#watering-status').textContent = ''
  renderRoutines(plant, plans)
  $('#edit-care-plans').onclick = () => {
    openEditor(plant, true, true)
  }
  renderChecklist(plant)
  $('#condition-note').value = plant.conditionNotes?.[today] ?? ''
  $('#save-condition-note').onclick = () => {
    const notes = { ...plant.conditionNotes }
    const note = $('#condition-note').value.trim()
    if (note) notes[today] = note
    else delete notes[today]
    try {
      updateOwnedDetail({ ...plant, conditionNotes: notes }, '상태 메모를 저장했습니다.')
    } catch {
      $('#watering-status').textContent = '상태 메모를 저장할 수 없습니다.'
    }
  }
  showGrowth(plant, today, (updated, message) => {
    const current = saved.find((entry) => entry.id === updated.id)
    if (!current) throw new Error('삭제된 화분에는 성장 기록을 저장할 수 없습니다.')
    const merged = { ...current, growthEntries: updated.growthEntries }
    if (dialog.open && detailPlantId === merged.id) updateOwnedDetail(merged, message)
    else persist(saved.map((entry) => entry.id === merged.id ? merged : entry), message)
  }, opening)
  $('#edit-owned-detail').onclick = () => {
    openEditor(plant, true)
  }
  if (opening) {
    selectTab('status')
    photoPlantId = plant.id
    clearPhotoPreview()
    $('#owned-photo').alt = `${plant.nickname || plant.name} 사진`
    $('#photo-status').textContent = ''
    $('#photo-file').value = ''
    dialog.show()
    $('#collection').hidden = true
    $('main > header').hidden = true
    $('#owned-detail-title').focus({ preventScroll: true })
    window.scrollTo(0, 0)
    showPhoto(plant.id).catch(() => {
      if (photoPlantId === plant.id) $('#photo-status').textContent = '사진을 불러올 수 없습니다.'
    })
  }
}

function renderCalendar() {
  const [year, month] = calendarMonth.split('-').map(Number)
  $('#calendar-month').textContent = `${year}년 ${month}월`
  $('#care-day').textContent = `${selectedDate} 관리 기록`
  const completed = new Map()
  const upcoming = new Map()
  for (const plant of saved) {
    const plans = [...carePlans(plant), ...(plant.archivedCare ?? [])]
    for (const date of new Set([...(plant.managedDates ?? []), ...plans.flatMap(({ id }) => routineDates(plant, id))])) {
      completed.set(date, (completed.get(date) ?? 0) + 1)
    }
    for (const { date } of dueRoutines(plant)) upcoming.set(date, (upcoming.get(date) ?? 0) + 1)
  }
  const due = saved.filter((plant) => dueRoutines(plant).some(({ date }) => date <= today)).length
  $('#care-summary').textContent = `선택한 날 관리 완료 ${completed.get(selectedDate) ?? 0}개 · 오늘 기준 관리 필요 ${due}개`
  const cells = []
  const firstDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate()
  for (let index = 0; index < firstDay; index++) cells.push(document.createElement('span'))
  for (let day = 1; day <= days; day++) {
    const date = `${calendarMonth}-${String(day).padStart(2, '0')}`
    const done = completed.get(date) ?? 0
    const planned = upcoming.get(date) ?? 0
    const due = date <= today && planned > 0
    const cell = button(String(day), () => {
      selectedDate = date
      renderCalendar()
      renderSaved()
      $('#calendar-days [aria-pressed="true"]').focus()
    }, '')
    cell.classList.add('calendar-day')
    cell.setAttribute('aria-label', `${date}${done ? `, 관리 완료 화분 ${done}개` : ''}${planned ? `, ${due ? '관리 필요' : '관리 예정'} ${planned}건` : ''}`)
    cell.setAttribute('aria-pressed', String(date === selectedDate))
    if (date === today) cell.setAttribute('aria-current', 'date')
    const marks = document.createElement('span')
    marks.className = 'calendar-marks'
    marks.setAttribute('aria-hidden', 'true')
    if (done) marks.append(`✓${done}`)
    if (planned) {
      const indicator = document.createElement('span')
      indicator.className = due ? 'due-text' : 'meta'
      indicator.textContent = due ? `!${planned}` : `·${planned}`
      marks.append(indicator)
    }
    cell.append(marks)
    cells.push(cell)
  }
  $('#calendar-days').replaceChildren(...cells)
}

function changeMonth(offset) {
  const [year, month] = calendarMonth.split('-').map(Number)
  calendarMonth = new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 7)
  selectedDate = today.startsWith(calendarMonth) ? today : `${calendarMonth}-01`
  renderCalendar()
  renderSaved()
}

function renderSaved() {
  $('#quick-plants').replaceChildren(...saved.slice(-5).reverse().map((plant) => {
    const name = plant.nickname || plant.name
    return button(name, () => goToPlant(plant.id), '빠른 열기')
  }))
  ownedPage = Math.min(ownedPage, Math.max(1, Math.ceil(saved.length / pageSize)))
  const view = visiblePage(saved, ownedPage, $('#owned-pages'), (page) => {
    ownedPage = page
    renderSaved()
  })
  if (!saved.length) {
    const empty = document.createElement('li')
    empty.textContent = '아직 등록한 식물이 없습니다.'
    $('#owned').replaceChildren(empty)
    return
  }
  $('#owned').replaceChildren(...view.map((plant) => {
    const title = plant.nickname || plant.name
    const description = [plant.nickname && plant.name, labelForPlace(plant.actualPlace)]
      .filter(Boolean).join(' · ')
    const { item, text, actions } = row(title, description, '수정', () => openEditor(plant, true))
    const titleButton = button(title, () => goToPlant(plant.id), '')
    titleButton.className = 'plant-link'
    titleButton.setAttribute('aria-label', `${title} 관리 상세`)
    text.firstElementChild.replaceWith(titleButton)
    for (const { title, date, check } of dueRoutines(plant)) {
      const deadline = document.createElement('span')
      const due = date <= today
      deadline.className = `care-deadline ${due ? 'due-text' : 'meta'}`
      deadline.textContent = `${due ? '! ' : ''}${title}${check ? ' 필요 여부 확인' : ''} · ${remaining(date)}`
      text.append(deadline)
    }
    const listed = new Set(dueRoutines(plant).filter(({ date }) => date <= today).map(({ id }) => id))
    for (const task of seasonalTasks(plant, today)) {
      if (task.status !== 'now' || listed.has(task.id)) continue
      text.append(element('span', `! ${task.title} 시기 · 상세에서 확인`, 'care-deadline due-text'))
    }
    if (selectedDate <= today) {
      const label = document.createElement('label')
      label.className = 'care-checkbox'
      const check = document.createElement('input')
      check.type = 'checkbox'
      check.checked = (plant.managedDates ?? []).includes(selectedDate)
      check.setAttribute('aria-label', `${title} ${selectedDate} 관리 완료`)
      check.addEventListener('change', () => {
        const dates = new Set(plant.managedDates ?? [])
        if (check.checked) dates.add(selectedDate)
        else dates.delete(selectedDate)
        try {
          persist(saved.map((entry) => entry.id === plant.id ? { ...entry, managedDates: [...dates].sort() } : entry),
            check.checked ? '관리 완료를 기록했습니다.' : '관리 완료 기록을 취소했습니다.')
          document.getElementById(check.id)?.focus()
        } catch {
          check.checked = !check.checked
          $('#message').textContent = '관리 기록을 저장할 수 없습니다.'
        }
      })
      check.id = `care-${plant.id}`
      label.append(check, '이날 관리 완료')
      text.append(label)
    }
    actions.append(button('삭제', () => {
      if (!confirm(`‘${title}’을 내 식물에서 삭제할까요?`)) return
      try {
        persist(saved.filter(({ id }) => id !== plant.id), '식물을 삭제했습니다.')
        Promise.all([deletePhoto(plant.id), ...(plant.growthEntries ?? []).filter((entry) => entry.photo)
          .map((entry) => deletePhoto(growthPhotoId(plant.id, entry.id)))]).catch(() => {
          $('#message').textContent = '식물 목록에서 삭제했습니다. 사진 저장소의 정리를 완료하지 못했습니다.'
        })
      } catch {
        $('#message').textContent = '삭제 결과를 저장할 수 없습니다.'
      }
    }, title))
    return item
  }))
}

// 2. 오늘 할 일 · 3. 계절 알림 (홈 화면)
function plantLabel(plant) {
  return plant.nickname || plant.name
}

function readHiddenAlerts() {
  try {
    const value = JSON.parse(localStorage.getItem(hiddenAlertsKey) ?? '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function taskTitle(plan) {
  return plan.check ? `${plan.title} 필요 여부 확인` : plan.title
}

function taskWhen(task) {
  if (task.done) return '오늘 완료'
  if (task.reviewed) return '오늘 확인 · 생략'
  if (task.late > 0) return `${task.late}일 지남`
  const days = daysBetween(today, task.date)
  if (days === 0) return '오늘'
  const weekday = new Intl.DateTimeFormat('ko-KR', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${task.date}T00:00:00Z`))
  return `${days === 1 ? '내일' : `${days}일 뒤`} · ${task.date.slice(5).replace('-', '/')} (${weekday})`
}

async function toggleTask(task, checked) {
  const { plant, plan } = task
  const current = saved.find(({ id }) => id === plant.id)
  if (!current) return
  if (plan.id === 'photo' && !checked) {
    renderHome()
    return
  }
  if (plan.id === 'photo' && checked) {
    goToPlant(plant.id)
    setTimeout(() => {
      selectTab('growth')
      $('#growth-form [name=photo]').focus()
    })
    return
  }
  if (plan.id === 'water' && checked && !await confirmWatering(current)) {
    renderHome()
    return
  }
  let updated = current
  if (!checked && task.reviewed) {
    updated = { ...current, careReviews: { ...current.careReviews, [plan.id]: (current.careReviews?.[plan.id] ?? []).filter((date) => date !== today) } }
  } else {
    updated = setCompletion(current, plan.id, today, checked)
  }
  try {
    persist(saved.map((entry) => entry.id === updated.id ? updated : entry),
      `‘${plantLabel(plant)}’ ${plan.title} ${checked ? '완료를 기록했습니다.' : '기록을 취소했습니다.'}`)
    document.getElementById(`task-${task.key}`)?.focus()
  } catch {
    $('#message').textContent = '관리 기록을 저장할 수 없습니다.'
    renderHome()
  }
}

function skipTask(task) {
  const current = saved.find(({ id }) => id === task.plant.id)
  if (!current) return
  const reviews = new Set(current.careReviews?.[task.plan.id] ?? [])
  reviews.add(today)
  try {
    persist(saved.map((entry) => entry.id === current.id ? { ...current, careReviews: { ...current.careReviews, [task.plan.id]: [...reviews].sort() } } : entry),
      `‘${plantLabel(current)}’ ${task.plan.title} 확인을 기록했습니다. 이번에는 생략합니다.`)
    document.getElementById(`task-${task.key}`)?.focus()
  } catch {
    $('#message').textContent = '확인 기록을 저장할 수 없습니다.'
  }
}

function taskRow(task) {
  const finished = task.done || task.reviewed
  const item = element('li', null, `task-item${finished ? ' finished' : ''}${task.late > 0 ? ' late' : ''}`)
  const label = element('label', null, 'task-check')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.id = `task-${task.key}`
  input.checked = finished
  input.addEventListener('change', () => toggleTask(task, input.checked))
  const text = element('span', null, 'task-text')
  text.append(element('strong', taskTitle(task.plan)), element('span', taskWhen(task), task.late > 0 && !finished ? 'due-text' : 'meta'))
  label.append(input, text)
  const plantButton = button(plantLabel(task.plant), () => goToPlant(task.plant.id), '화분 열기')
  plantButton.className = 'plant-link task-plant'
  plantButton.setAttribute('aria-label', `${plantLabel(task.plant)} 화분 열기`)
  item.append(label, plantButton)
  if (task.plan.check && !finished) {
    const skip = button('확인만 · 생략', () => skipTask(task), `${plantLabel(task.plant)} ${task.plan.title}`)
    skip.classList.add('small-button')
    item.append(skip)
  }
  return item
}

function alertItem(alert, plants, hideable) {
  const item = element('li', null, `alert-item ${alert.level}`)
  const head = element('p', null, 'alert-head')
  head.append(element('span', alert.level === 'warn' ? '주의' : '참고', `badge ${alert.level === 'warn' ? 'warn' : 'info'}`), element('strong', alert.title))
  item.append(head, element('p', alert.text))
  if (plants) item.append(element('p', `해당 화분 · ${plants.map(plantLabel).join(', ')}`, 'meta'))
  const actions = element('div', null, 'alert-actions')
  if (alert.link) {
    const link = button(alert.link === 'all' ? '병해충 도감 보기' : '관련 병해충 보기', () => openPest(alert.link === 'all' ? '' : alert.link), alert.title)
    link.classList.add('small-button')
    actions.append(link)
  }
  if (hideable) {
    const hide = button('이번 달 숨기기', () => {
      const hidden = readHiddenAlerts()
      for (const key of Object.keys(hidden)) if (!key.endsWith(today.slice(0, 7))) delete hidden[key]
      hidden[`${alert.id}:${today.slice(0, 7)}`] = true
      try { localStorage.setItem(hiddenAlertsKey, JSON.stringify(hidden)) } catch { /* 저장할 수 없으면 이번 화면에서만 숨김 */ }
      item.remove()
      if (!$('#season-list').children.length) $('#season-board').hidden = true
    }, alert.title)
    hide.classList.add('small-button')
    actions.append(hide)
  }
  if (actions.children.length) item.append(actions)
  return item
}

function renderHome() {
  const { today: todayTasks, week } = careTasks(saved, today)
  const finished = todayTasks.filter((task) => task.done || task.reviewed).length
  const left = todayTasks.length - finished
  $('#today-progress').textContent = todayTasks.length ? `${finished}/${todayTasks.length} 완료` : ''
  $('#today-progress').hidden = !todayTasks.length
  $('#today-summary').textContent = !saved.length ? '식물을 추가하고 관리 주기를 정하면 할 일이 여기에 모여요.'
    : !todayTasks.length ? '오늘 할 일이 없어요. 흙 상태만 가볍게 살펴보세요.'
      : left ? `오늘 ${left}개 남았어요. 체크하면 관리 기록에 바로 저장돼요.` : '오늘 할 일을 모두 마쳤어요.'
  $('#today-list').replaceChildren(...todayTasks.map(taskRow))
  $('#week-title').hidden = !week.length
  $('#week-list').replaceChildren(...week.map(taskRow))
  const hidden = readHiddenAlerts()
  const grouped = new Map()
  const weatherGrouped = new Map()
  for (const plant of saved) {
    for (const alert of plantWeatherAlerts(plant)) {
      const key = `${alert.id}|${alert.text}`
      if (!weatherGrouped.has(key)) weatherGrouped.set(key, { alert, plants: [] })
      weatherGrouped.get(key).plants.push(plant)
    }
  }
  renderWeather([...weatherGrouped.values()].sort((a, b) => (a.alert.level === 'warn' ? 0 : 1) - (b.alert.level === 'warn' ? 0 : 1)))
  for (const plant of saved) {
    for (const alert of plantAlerts(plant).filter((entry) => !entry.weather)) {
      if (hidden[`${alert.id}:${today.slice(0, 7)}`]) continue
      const key = `${alert.id}|${alert.text}`
      if (!grouped.has(key)) grouped.set(key, { alert, plants: [] })
      grouped.get(key).plants.push(plant)
    }
  }
  const alerts = [...grouped.values()].sort((a, b) => (a.alert.level === 'warn' ? 0 : 1) - (b.alert.level === 'warn' ? 0 : 1))
  $('#season-board').hidden = !alerts.length
  $('#season-list').replaceChildren(...alerts.map(({ alert, plants }) => alertItem(alert, plants, true)))
}

function renderPlantSeason(plant) {
  const alerts = plantAlerts(plant)
  $('#plant-season-card').hidden = !alerts.length
  $('#plant-season-alerts').replaceChildren(...alerts.map((alert) => alertItem(alert, null, false)))
}

// 날씨 알림 (Open-Meteo). 지역을 고른 경우에만 인터넷에서 예보를 받습니다.
function readStored(name) {
  try { return JSON.parse(localStorage.getItem(name) ?? 'null') } catch { return null }
}
function writeStored(name, value) {
  try {
    if (value == null) localStorage.removeItem(name)
    else localStorage.setItem(name, JSON.stringify(value))
  } catch { /* 저장할 수 없으면 이번 화면에서만 사용 */ }
}
let weatherPlace = readStored(weatherPlaceKey)
let forecast = readStored(weatherCacheKey)
if (forecast && weatherPlace && forecast.place !== weatherPlace.name) forecast = null
let weatherLoading = false
let weatherError = ''

function plantWeatherAlerts(plant) {
  return weatherPlace && forecast ? weatherAlerts(plant, forecast, labelForPlace(plant.actualPlace), today) : []
}
function plantAlerts(plant) {
  return mergeAlerts(seasonalAlerts(plant, today, labelForPlace(plant.actualPlace)), plantWeatherAlerts(plant))
}

const weatherCity = $('#weather-city')
weatherCity.append(...koreanCities.map((city) => new Option(city.name, city.name)))
const timeFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function renderWeather(groups) {
  const ready = Boolean(weatherPlace)
  $('#weather-setup').hidden = ready
  $('#weather-change').hidden = !ready
  if (ready) weatherCity.value = koreanCities.some((city) => city.name === weatherPlace.name) ? weatherPlace.name : ''
  const lines = []
  if (ready && forecast) {
    lines.push(`${weatherPlace.label ?? weatherPlace.name} · ${forecastSummary(forecast, today)}`)
    lines.push(`${timeFormat.format(new Date(forecast.fetchedAt))} 기준${isStale(forecast) ? ' (예전 예보)' : ''}`)
  } else if (ready) lines.push(`${weatherPlace.label ?? weatherPlace.name} · ${weatherLoading ? '날씨를 받아오는 중이에요…' : '아직 날씨를 받지 못했어요.'}`)
  if (weatherError) lines.push(weatherError)
  if (ready && forecast && !groups.length && !weatherLoading) lines.push(saved.length ? '오늘 날씨로는 따로 챙길 일이 없어요.' : '식물을 추가하면 화분 자리에 맞춰 알려 드려요.')
  $('#weather-summary').textContent = lines.join(' · ')
  $('#weather-list').replaceChildren(...groups.map(({ alert, plants }) => alertItem(alert, plants, false)))
}

async function refreshWeather(force = false) {
  if (!weatherPlace || weatherLoading) return
  if (!force && forecast && !isStale(forecast)) return
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    weatherError = forecast ? '인터넷에 연결되어 있지 않아 마지막 예보를 보여 드려요.' : '인터넷에 연결되면 날씨를 받아올게요.'
    renderHome()
    return
  }
  weatherLoading = true
  weatherError = ''
  renderHome()
  const place = weatherPlace
  try {
    const next = await fetchForecast(place)
    if (place !== weatherPlace) return
    forecast = { ...next, place: place.name }
    writeStored(weatherCacheKey, forecast)
  } catch {
    if (place === weatherPlace) weatherError = forecast ? '날씨를 새로 받지 못해 마지막 예보를 보여 드려요.' : '날씨를 받지 못했어요. 인터넷 연결을 확인해 주세요.'
  } finally {
    weatherLoading = false
    renderHome()
    if ($('#owned-detail').open) {
      const plant = saved.find((entry) => entry.id === detailPlantId)
      if (plant) { renderPlantSeason(plant); renderWeatherFill() }
    }
  }
}

function chooseWeatherPlace(place) {
  weatherPlace = place
  writeStored(weatherPlaceKey, place)
  forecast = null
  writeStored(weatherCacheKey, null)
  weatherError = ''
  refreshWeather(true)
}

weatherCity.addEventListener('change', () => {
  const city = koreanCities.find((entry) => entry.name === weatherCity.value)
  if (city) chooseWeatherPlace({ name: city.name, lat: city.lat, lon: city.lon })
})
$('#weather-change').addEventListener('click', () => {
  $('#weather-setup').hidden = false
  $('#weather-change').hidden = true
  weatherCity.focus()
})
$('#weather-locate').addEventListener('click', () => {
  const show = (message) => { weatherError = message; renderHome() }
  if (!navigator.geolocation) return show('이 브라우저에서는 위치를 찾을 수 없어요. 목록에서 지역을 골라 주세요.')
  show('현재 위치를 찾는 중이에요…')
  navigator.geolocation.getCurrentPosition((position) => {
    const { latitude: lat, longitude: lon } = position.coords
    const city = nearestCity(lat, lon)
    chooseWeatherPlace({ name: city.name, label: `현재 위치(${city.name} 근처)`, lat, lon })
  }, () => show('위치를 확인하지 못했어요. 파일로 열었거나 위치 권한이 꺼져 있으면 목록에서 지역을 골라 주세요.'),
  { timeout: 10_000, maximumAge: 3_600_000 })
})
window.addEventListener('online', () => refreshWeather())

function renderWeatherFill() {
  const fill = $('#environment-weather')
  const day = forecast?.days?.find((entry) => entry.date === today) ?? forecast?.days?.[0]
  fill.hidden = !(weatherPlace && day && day.min != null)
  fill.onclick = () => {
    const next = forecast.days[forecast.days.indexOf(day) + 1]
    const low = Math.min(day.min, next?.min ?? day.min)
    $('#environment-temperature').value = String(Math.round(low * 2) / 2)
    $('#environment-temperature').focus()
  }
}

// 어두운 화면: 기기 설정을 따르는 '자동'이 기본이고, 버튼으로 어둡게·밝게를 고를 수 있습니다.
const themeLabels = { auto: '🌓 화면 자동', dark: '🌙 어두운 화면', light: '☀️ 밝은 화면' }
const themeOrder = ['auto', 'dark', 'light']
function applyTheme(theme) {
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme
  else delete document.documentElement.dataset.theme
  const toggle = $('#theme-toggle')
  toggle.textContent = themeLabels[theme] ?? themeLabels.auto
  toggle.setAttribute('aria-label', `화면 밝기: ${(themeLabels[theme] ?? themeLabels.auto).slice(2).trim()}. 눌러서 바꾸기`)
  const dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f1412' : '#12613c')
}
let theme = 'auto'
try { theme = localStorage.getItem(themeKey) || 'auto' } catch { /* 기본값 사용 */ }
applyTheme(theme)
$('#theme-toggle').addEventListener('click', () => {
  theme = themeOrder[(themeOrder.indexOf(theme) + 1) % themeOrder.length]
  try {
    if (theme === 'auto') localStorage.removeItem(themeKey)
    else localStorage.setItem(themeKey, theme)
  } catch { /* 저장할 수 없으면 이번 화면에서만 적용 */ }
  applyTheme(theme)
  redrawCharts()
})
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { applyTheme(theme); redrawCharts() })
function redrawCharts() {
  if (!$('#owned-detail').open) return
  const plant = saved.find((entry) => entry.id === detailPlantId)
  if (plant) openOwnedDetail(plant)
}

// 4. 병해충 도감
let focusPest = ''
function openPest(id) {
  focusPest = id
  if (id) {
    $('#pest-kind').value = ''
    $('#pest-search').value = ''
  }
  if (location.hash === '#pests') showPage()
  else location.hash = '#pests'
}

function renderPests() {
  const kind = $('#pest-kind').value
  const query = searchable($('#pest-search').value)
  const matches = pestGuide.filter((entry) => (!kind || entry.kind === kind) &&
    (!query || searchable([entry.name, entry.aliases, entry.summary, ...entry.symptoms, entry.hosts].join(' ')).includes(query)))
  $('#pest-count').textContent = matches.length ? `${matches.length}개` : '찾는 병해충이 없어요. 다른 증상으로 찾아보세요.'
  const kinds = Object.fromEntries(pestKinds)
  $('#pest-list').replaceChildren(...matches.map((entry) => {
    const card = element('details', null, 'pest-card')
    card.id = `pest-${entry.id}`
    const summary = element('summary')
    const title = element('span', null, 'pest-title')
    title.append(element('strong', entry.name), element('span', kinds[entry.kind], `badge ${entry.kind === 'pest' ? 'warn' : 'info'}`))
    summary.append(title, element('span', entry.summary, 'meta'))
    const section = (heading, content) => {
      const block = element('div', null, 'pest-section')
      block.append(element('h3', heading))
      if (Array.isArray(content)) {
        const list = element('ul')
        list.append(...content.map((text) => element('li', text)))
        block.append(list)
      } else block.append(element('p', content))
      return block
    }
    card.append(summary, section('이런 증상이 보여요', entry.symptoms), section('이렇게 확인하세요', entry.check),
      section('바로 할 일', entry.actions), section('약제·방제', entry.treatment), section('예방', entry.prevention),
      element('p', `잘 생기는 때 · ${entry.season}`, 'meta'), element('p', `자주 생기는 식물 · ${entry.hosts}`, 'meta'))
    return card
  }))
  $('#pest-safety').textContent = pestSafety
}
$('#pest-kind').addEventListener('change', renderPests)
$('#pest-search').addEventListener('input', renderPests)

// 5. 물주기 패턴 분석
const svgNs = 'http://www.w3.org/2000/svg'
function svg(tag, attributes = {}, text) {
  const node = document.createElementNS(svgNs, tag)
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  if (text != null) node.textContent = text
  return node
}

const waterStatus = { often: ['너무 자주', '▲'], ok: ['적정', '●'], late: ['늦음', '▼'] }

function drawWaterChart(result) {
  const container = $('#water-chart')
  const points = result.intervals.slice(-16)
  if (!points.length) {
    container.replaceChildren()
    return
  }
  const narrow = window.matchMedia('(max-width: 600px)').matches
  const width = narrow ? 340 : 600
  const height = narrow ? 200 : 220
  const left = 30
  const right = 8
  const top = 18
  const bottom = 24
  const plotW = width - left - right
  const plotH = height - top - bottom
  const max = Math.max(result.high + 2, ...points.map(({ days }) => days)) * 1.1
  const y = (value) => top + plotH - (value / max) * plotH
  const chart = svg('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', class: 'water-svg',
    'aria-label': `물주기 간격 막대 그래프. 기준 ${result.low}~${result.high}일. ${points.map(({ to, days, status }) => `${to} ${days}일 ${waterStatus[status][0]}`).join(', ')}` })
  chart.append(svg('rect', { x: left, y: y(result.high), width: plotW, height: y(result.low) - y(result.high), class: 'water-band' }))
  const step = max > 40 ? 10 : max > 16 ? 5 : 2
  for (let value = 0; value <= max; value += step) {
    chart.append(svg('line', { x1: left, x2: width - right, y1: y(value), y2: y(value), class: 'water-grid' }),
      svg('text', { x: left - 6, y: y(value) + 4, class: 'water-axis', 'text-anchor': 'end' }, String(value)))
  }
  chart.append(svg('line', { x1: left, x2: width - right, y1: y(result.target), y2: y(result.target), class: 'water-target' }))
  const slot = plotW / points.length
  const barW = Math.min(36, slot - 2)
  points.forEach((point, index) => {
    const x = left + slot * index + (slot - barW) / 2
    const top = y(point.days)
    const h = Math.max(2, y(0) - top)
    const r = Math.min(4, barW / 2, h)
    const path = `M${x},${y(0)} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${y(0)} Z`
    const bar = svg('path', { d: path, class: `water-bar ${point.status}` })
    bar.append(svg('title', {}, `${point.from} → ${point.to} · ${point.days}일 · ${waterStatus[point.status][0]}${point.wetSoil ? ' · 흙이 젖은 날 물 줌' : ''}`))
    chart.append(bar)
    const labelEvery = Math.ceil(points.length / (narrow ? 4 : 8))
    const last = points.length - 1
    if (index === last || (index % labelEvery === 0 && last - index >= labelEvery)) {
      chart.append(svg('text', { x: x + barW / 2, y: height - bottom + 16, class: 'water-axis', 'text-anchor': 'middle' }, point.to.slice(5).replace('-', '/')))
    }
    if (points.length <= (narrow ? 8 : 12)) chart.append(svg('text', { x: x + barW / 2, y: top - 4, class: 'water-value', 'text-anchor': 'middle' }, String(point.days)))
  })
  const legend = element('p', null, 'water-legend')
  for (const [status, [label, mark]] of Object.entries(waterStatus)) {
    const entry = element('span', null, `legend-item ${status}`)
    entry.append(element('span', null, 'legend-swatch'), `${mark} ${label}`)
    legend.append(entry)
  }
  const band = element('span', null, 'legend-item band')
  band.append(element('span', null, 'legend-swatch'), `적정 범위 ${result.low}~${result.high}일`)
  const target = element('span', null, 'legend-item target')
  target.append(element('span', null, 'legend-swatch'), `기준 ${result.target}일`)
  legend.append(band, target)
  container.replaceChildren(element('p', '막대 하나 = 앞 물주기부터 그날까지 며칠 걸렸는지 (아래는 물 준 날짜)', 'meta'), chart, legend)
}

function renderWaterAnalysis(plant, profile) {
  const need = waterNeed(plant, profile, today)
  const result = wateringAnalysis(plant, today, { days: Number($('#water-range').value), need })
  const verdict = $('#water-verdict')
  verdict.textContent = result.message
  verdict.className = `water-verdict ${result.verdict}`
  const total = result.intervals.length
  $('#water-stats').replaceChildren(...(total ? [
    metric('평균 간격', `${result.average}일`),
    metric('기준 간격', `${result.target}일 · ${result.custom ? '내 설정' : '추정'}`),
    metric('너무 자주 · 적정 · 늦음', `${result.counts.often} · ${result.counts.ok} · ${result.counts.late}회`),
    metric('마지막 물주기 후', result.sinceLast == null ? '기록 없음' : `${result.sinceLast}일`)
  ] : []))
  drawWaterChart(result)
  $('#water-tips').replaceChildren(...result.tips.map((tip) => element('li', tip)))
  $('#water-table-wrap').hidden = !total
  const header = element('tr')
  header.append(...['이전 물주기', '물 준 날', '간격', '판정'].map((text) => element('th', text)))
  $('#water-table').replaceChildren(header, ...result.intervals.slice().reverse().map((point) => {
    const rowNode = element('tr')
    rowNode.append(element('td', point.from), element('td', point.to), element('td', `${point.days}일`),
      element('td', `${waterStatus[point.status][1]} ${waterStatus[point.status][0]}${point.wetSoil ? ' · 흙 젖음' : ''}`))
    return rowNode
  }))
  $('#water-range').onchange = () => renderWaterAnalysis(saved.find(({ id }) => id === plant.id) ?? plant, profile)
}

function persist(next, message) {
  localStorage.setItem(key, JSON.stringify(next))
  saved = next
  renderCalendar()
  renderSaved()
  renderHome()
  renderDiagnosePlants()
  renderDiary()
  $('#message').textContent = message
}

function updateImportStatus(note = '') {
  $('#import-status').textContent = uploaded.length
    ? `엑셀 식물 ${uploaded.length}개를 식물 추가에서 선택할 수 있습니다.${note ? ` ${note}` : ''}`
    : '불러온 엑셀 목록이 없습니다.'
}

// Same match rule as openEditor: same name, and scientific names agree when both are given.
function sameUploadedPlant(a, b) {
  return searchable(a.name) === searchable(b.name)
    && (!a.scientific || !b.scientific || searchable(a.scientific) === searchable(b.scientific))
}

// Build the record the 식물 추가 form would save for an uploaded row left at its defaults.
function plantFromUpload(entry) {
  const recommend = findRecommendation(entry)
  const seasonalLocations = Object.fromEntries(seasons.map((season) => [season, '']))
  Object.assign(seasonalLocations, seasonalPlacementFor(recommend?.profile))
  const place = (seasonalLocations[seasonForDate(today)] ?? '').replace(/ · (?:한낮 과열 확인|야간 냉기 피하기).*$/, '')
  return {
    id: crypto.randomUUID(),
    name: entry.name,
    scientific: entry.scientific ?? '',
    guideId: '',
    nickname: '',
    actualPlace: place ? locationOption(place) : '',
    lastWateredDate: '',
    waterDates: [],
    routineHistory: { water: [] },
    registeredDate: today,
    customCare: [],
    archivedCare: [],
    ...Object.fromEntries(careFields.map((field) => [field, recommend?.[field] ?? ''])),
    seasonalLocations,
    conditions: conditionFields.map((_, index) => entry.conditions?.[index] || null),
    importedFrom: 'workbook'
  }
}

function registerUploaded(entries) {
  const added = []
  let existing = 0
  for (const entry of entries) {
    if (saved.some((plant) => sameUploadedPlant(plant, entry))) existing += 1
    else if (!added.some((plant) => sameUploadedPlant(plant, entry))) added.push(plantFromUpload(entry))
  }
  const parts = []
  if (added.length) parts.push(`내 식물에 ${added.length}개를 새로 등록했습니다.`)
  if (existing) parts.push(`이미 등록된 ${existing}개는 그대로 두었습니다.`)
  if (!added.length) return parts.join(' ')
  ownedPage = Math.ceil((saved.length + added.length) / pageSize)
  persist([...saved, ...added], parts.join(' '))
  return parts.join(' ')
}

function populatePicker() {
  picker.replaceChildren(new Option('식물 선택', ''), new Option('직접 입력', 'manual'))
  const groups = [
    ['엑셀에서 가져온 식물', 'upload', uploaded],
    ['실내 반려식물', 'indoor', indoorPlants],
    ['초기 도감', 'catalog', corePlants],
    ['추가 국내 식물 100종', 'extended', extraPlants],
    ['첨부 관리표', 'original', originals]
  ]
  for (const [label, key, entries] of groups) {
    if (!entries.length) continue
    const group = document.createElement('optgroup')
    group.label = label
    const counts = new Map()
    for (const entry of entries) counts.set(entry.name, (counts.get(entry.name) ?? 0) + 1)
    entries.forEach((entry, index) => {
      const suffix = counts.get(entry.name) > 1 ? ` (목록 ${index + 1})` : ''
      group.append(new Option(entry.name + suffix, `${key}:${index}`))
    })
    picker.append(group)
  }
}

function setPlantDefaults(plant) {
  form.elements.namedItem('name').value = plant.name ?? ''
  form.elements.namedItem('scientific').value = plant.scientific ?? ''
  form.elements.namedItem('guideId').value = plant.guideId ?? ''
  const recommend = findRecommendation(plant)
  for (const field of careFields) form.elements.namedItem(field).value = plant[field] ?? recommend?.[field] ?? ''
  const placements = plant.seasonalLocations ?? seasonalPlacementFor(recommend?.profile)
  for (const season of seasons) form.elements.namedItem(`placement-${season}`).value = placements[season] ?? ''
  updateRegistrationPlacement()
  $('#recommendation-status').textContent = recommend ? `기본 추천 자료 · ${recommend.source}` : ''
  conditionFields.forEach((field, index) => {
    field.value = String(plant.conditions?.[index] ?? '')
  })
}

function appendPlanField(plan) {
  const row = document.createElement('div')
  row.className = 'care-plan-row'
  const enabled = document.createElement('input')
  enabled.type = 'checkbox'
  enabled.name = `enabled-${plan.id}`
  enabled.checked = plan.enabled
  const enabledLabel = document.createElement('label')
  enabledLabel.className = 'care-checkbox'
  enabledLabel.append(enabled, plan.title)
  const interval = document.createElement('input')
  interval.type = 'number'
  interval.name = plan.field ?? `interval-${plan.id}`
  interval.min = '1'
  interval.max = '3650'
  interval.step = '1'
  interval.placeholder = '간격 (일)'
  interval.setAttribute('aria-label', `${plan.title} 간격 (일)`)
  interval.value = plan.interval ?? ''
  interval.addEventListener('input', () => {
    if (interval.value) enabled.checked = true
  })
  row.append(enabledLabel, interval)
  if (plan.id.startsWith('custom-')) {
    const remove = button('삭제', () => {
      if (!confirm(`‘${plan.title}’ 항목을 삭제할까요? 이전 완료 기록은 유지됩니다.`)) return
      const item = customDraft.find(({ id }) => id === plan.id)
      customDraft = customDraft.filter(({ id }) => id !== plan.id)
      if (item) archivedDraft.push(item)
      row.remove()
      $('#custom-care-status').textContent = `‘${plan.title}’ 삭제는 저장할 때 적용됩니다.`
      $('#custom-care-name').focus()
    }, plan.title)
    remove.classList.add('delete-care')
    row.append(remove)
  }
  $('#care-plan-fields').append(row)
}

function openEditor(plant = {}, edit = false, showPlans = false) {
  editingId = edit ? plant.id : null
  actualLocationChosen = false
  returnToCare = showPlans
  customDraft = [...(plant.customCare ?? [])]
  archivedDraft = [...(plant.archivedCare ?? [])]
  form.reset()
  const suggestions = [
    ...places.values(), ...extraLocations,
    ...saved.flatMap((entry) => Object.values(entry.seasonalLocations ?? {}))
  ]
  locationInput.replaceChildren(new Option('미지정', ''), ...[...places].map(([code, name]) => new Option(name, code)))
  for (const name of suggestions.filter(Boolean)) ensureLocationOption(locationOption(name))
  ensureLocationOption(plant.actualPlace)
  $('#form-error').textContent = ''
  for (const details of form.querySelectorAll('details')) details.open = false
  $('#care-plan-editor').open = showPlans
  $('#custom-care-status').textContent = ''
  $('#care-plan-fields').replaceChildren()
  carePlans(plant).forEach((plan) => appendPlanField(plan))
  $('#editor-title').textContent = edit ? '식물 수정' : '식물 추가'
  populatePicker()
  const groups = [['upload', uploaded], ['indoor', indoorPlants], ['catalog', corePlants], ['extended', extraPlants], ['original', originals]]
  const group = groups.find(([, entries]) => entries.includes(plant))
  const uploadedMatch = plant.name && uploaded.find((entry) => searchable(entry.name) === searchable(plant.name)
    && (!entry.scientific || !plant.scientific || searchable(entry.scientific) === searchable(plant.scientific)))
  const selected = !edit && uploadedMatch ? uploadedMatch : plant
  picker.value = !edit && uploadedMatch ? `upload:${uploaded.indexOf(uploadedMatch)}`
    : group ? `${group[0]}:${group[1].indexOf(plant)}` : ''
  $('#choose-plant').hidden = edit
  picker.disabled = edit
  $('#manual-name').hidden = !edit
  for (const field of ['nickname', 'actualPlace', 'lastWateredDate']) {
    form.elements.namedItem(field).value = String(plant[field] ?? '').trim()
  }
  const registered = form.elements.namedItem('registeredDate')
  registered.max = today
  registered.value = plant.registeredDate || today
  form.elements.namedItem('lastWateredDate').max = today
  setPlantDefaults(selected)
  editor.showModal()
  if (showPlans) $('#care-plan-editor summary').focus()
}

$('#add-custom-care').addEventListener('click', () => {
  const input = $('#custom-care-name')
  const title = input.value.trim()
  const status = $('#custom-care-status')
  if (!title || [...basicCare, ...customDraft].some((item) => searchable(item.title) === searchable(title))) {
    status.textContent = title ? '같은 이름의 관리 항목이 이미 있습니다.' : '관리 항목 이름을 입력하세요.'
    input.focus()
    return
  }
  const archived = archivedDraft.find((item) => searchable(item.title) === searchable(title))
  const definition = archived ? { ...archived, title } : { id: `custom-${crypto.randomUUID()}`, title }
  archivedDraft = archivedDraft.filter(({ id }) => id !== definition.id)
  customDraft.push(definition)
  appendPlanField({ ...definition, enabled: true })
  input.value = ''
  status.textContent = `‘${title}’을 추가했습니다. 저장하면 이 화분에 적용됩니다.`
})

locationInput.addEventListener('change', () => { actualLocationChosen = true })
form.elements.namedItem('registeredDate').addEventListener('input', updateRegistrationPlacement)
for (const season of seasons) form.elements.namedItem(`placement-${season}`).addEventListener('input', updateRegistrationPlacement)

picker.addEventListener('change', () => {
  const [group, index] = picker.value.split(':')
  const entries = { upload: uploaded, indoor: indoorPlants, catalog: corePlants, extended: extraPlants, original: originals }
  setPlantDefaults(entries[group]?.[index] ?? {})
  $('#manual-name').hidden = group !== 'manual'
  hideNameSuggestions()
  if (group === 'manual') form.elements.namedItem('name').focus()
})

const nameInput = form.elements.namedItem('name')
const nameSuggestions = $('#name-suggestions')
let nameMatches = []
let activeSuggestion = -1

function hideNameSuggestions() {
  nameMatches = []
  activeSuggestion = -1
  nameSuggestions.hidden = true
  nameSuggestions.replaceChildren()
  nameInput.setAttribute('aria-expanded', 'false')
  nameInput.removeAttribute('aria-activedescendant')
}

function highlightSuggestion(index) {
  activeSuggestion = index
  nameSuggestions.querySelectorAll('[role=option]').forEach((item, position) => {
    item.setAttribute('aria-selected', String(position === index))
    if (position === index) item.scrollIntoView({ block: 'nearest' })
  })
  if (index >= 0) nameInput.setAttribute('aria-activedescendant', `name-suggestion-${index}`)
  else nameInput.removeAttribute('aria-activedescendant')
}

function chooseSuggestion(match) {
  hideNameSuggestions()
  picker.value = match.value
  setPlantDefaults(match.entry)
  $('#manual-name').hidden = true
  $('#form-error').textContent = ''
  picker.focus()
}

const suggestionGroupLabels = { upload: '엑셀', indoor: '실내 반려식물', catalog: '초기 도감', extended: '국내 식물', original: '첨부 관리표' }

function showNameSuggestions() {
  if (editingId || picker.value !== 'manual') return hideNameSuggestions()
  nameMatches = suggestPlants([['upload', uploaded], ['indoor', indoorPlants], ['catalog', corePlants], ['extended', extraPlants], ['original', originals]], nameInput.value)
  if (!nameMatches.length) return hideNameSuggestions()
  nameSuggestions.replaceChildren(...nameMatches.map((match, index) => {
    const item = document.createElement('li')
    item.id = `name-suggestion-${index}`
    item.setAttribute('role', 'option')
    item.setAttribute('aria-selected', 'false')
    const name = document.createElement('strong')
    name.textContent = match.entry.name
    const detail = document.createElement('span')
    detail.textContent = [match.entry.scientific, suggestionGroupLabels[match.key]].filter(Boolean).join(' · ')
    item.append(name, detail)
    // pointerdown keeps the input focused so the tap is not lost to blur on phones.
    item.addEventListener('pointerdown', (event) => event.preventDefault())
    item.addEventListener('click', () => chooseSuggestion(match))
    return item
  }))
  nameSuggestions.hidden = false
  nameInput.setAttribute('aria-expanded', 'true')
  highlightSuggestion(-1)
}

nameInput.addEventListener('input', showNameSuggestions)
nameInput.addEventListener('focus', showNameSuggestions)
nameInput.addEventListener('blur', () => setTimeout(hideNameSuggestions, 150))
nameInput.addEventListener('keydown', (event) => {
  if (nameSuggestions.hidden || !nameMatches.length) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const step = event.key === 'ArrowDown' ? 1 : -1
    const total = nameMatches.length + 1
    highlightSuggestion(((activeSuggestion + 1 + step + total) % total) - 1)
  } else if (event.key === 'Enter' && activeSuggestion >= 0) {
    event.preventDefault()
    chooseSuggestion(nameMatches[activeSuggestion])
  } else if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    hideNameSuggestions()
  }
})

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const values = new FormData(form)
  const name = values.get('name').trim()
  if (!name) {
    $('#form-error').textContent = '식물 이름을 입력하세요.'
    form.elements.namedItem('name').focus()
    return
  }
  const previous = saved.find((entry) => entry.id === editingId)
  const registeredDate = values.get('registeredDate')
  if (!registeredDate || registeredDate > today) {
    $('#form-error').textContent = '등록일은 오늘까지의 날짜를 선택하세요.'
    return
  }
  const lastWateredDate = values.get('lastWateredDate')
  if (lastWateredDate > today) {
    $('#form-error').textContent = '물주기 기록은 오늘까지의 날짜를 선택하세요.'
    return
  }
  const dates = new Set(previous ? waterDates(previous) : [])
  if (lastWateredDate !== previous?.lastWateredDate) {
    dates.delete(previous?.lastWateredDate)
    if (lastWateredDate) dates.add(lastWateredDate)
  }
  const waterHistory = [...dates].sort()
  const previousPlans = new Map(previous ? carePlans(previous).map((plan) => [plan.id, plan]) : [])
  const plant = {
    ...previous,
    id: editingId ?? crypto.randomUUID(),
    name,
    scientific: values.get('scientific').trim(),
    guideId: values.get('guideId'),
    nickname: values.get('nickname').trim(),
    actualPlace: values.get('actualPlace'),
    lastWateredDate: waterHistory.at(-1) ?? '',
    waterDates: waterHistory,
    routineHistory: { ...previous?.routineHistory, water: waterHistory },
    registeredDate,
    customCare: customDraft,
    archivedCare: archivedDraft,
    carePlans: Object.fromEntries([...basicCare, ...customDraft].map(({ id, field }) => [id, {
      enabled: values.has(`enabled-${id}`),
      interval: Number(values.get(field ?? `interval-${id}`)) || null,
      startDate: previousPlans.get(id)?.interval ? previousPlans.get(id).startDate ?? today : today
    }])),
    ...Object.fromEntries(careFields.map((field) => [field, values.get(field).trim()])),
    seasonalLocations: Object.fromEntries(seasons.map((season) => [season, values.get(`placement-${season}`).trim()])),
    conditions: conditionFields.map((field) => field.value || null)
  }
  const next = editingId ? saved.map((entry) => entry.id === editingId ? plant : entry) : [...saved, plant]
  try {
    if (!editingId) ownedPage = Math.ceil(next.length / pageSize)
    persist(next, editingId ? '식물을 수정했습니다.' : '내 식물에 추가했습니다.')
    editor.close()
    if (dashboard.open && detailPlantId === plant.id) {
      openOwnedDetail(plant)
      if (returnToCare) selectTab('care', true)
    } else location.hash = '#collection'
  } catch {
    $('#form-error').textContent = '브라우저 저장소에 저장할 수 없습니다. 브라우저 설정을 확인하세요.'
  }
})

$('#close').addEventListener('click', () => editor.close())
$('#quick-care').addEventListener('click', () => selectTab('care', true))
$('#quick-settings').addEventListener('click', () => selectTab('settings', true))
$('#quick-growth').addEventListener('click', () => {
  selectTab('growth')
  $('#growth-form [name=date]').focus()
})
$('#quick-report').addEventListener('click', () => {
  selectTab('growth')
  $('#report-title').focus()
})
$('#owned-detail').addEventListener('close', () => {
  if ($('#owned-detail').open) return
  detailPlantId = null
  photoPlantId = null
  clearPhotoPreview()
  showPage()
})
$('#photo-file').addEventListener('change', async (event) => {
  const file = event.target.files[0]
  const id = photoPlantId
  if (!file || !id) return
  event.target.disabled = true
  $('#remove-photo').disabled = true
  try {
    await savePhoto(id, file)
    if (!saved.some((plant) => plant.id === id)) await deletePhoto(id)
    else await showPhoto(id)
    if (photoPlantId === id) $('#photo-status').textContent = '사진을 저장했습니다.'
  } catch (error) {
    if (photoPlantId === id) $('#photo-status').textContent = error.message || '사진을 저장할 수 없습니다.'
  } finally {
    event.target.value = ''
    event.target.disabled = false
    $('#remove-photo').disabled = false
  }
})
$('#remove-photo').addEventListener('click', async () => {
  const id = photoPlantId
  if (!id) return
  $('#remove-photo').disabled = true
  $('#photo-file').disabled = true
  try {
    await deletePhoto(id)
    if (photoPlantId === id) {
      clearPhotoPreview()
      $('#photo-status').textContent = '사진을 삭제했습니다.'
    }
  } catch {
    if (photoPlantId === id) $('#photo-status').textContent = '사진을 삭제할 수 없습니다.'
  } finally {
    $('#remove-photo').disabled = false
    $('#photo-file').disabled = false
  }
})
$('#export-backup').addEventListener('click', async (event) => {
  const button = event.currentTarget
  const status = $('#backup-status')
  if (!globalThis.JSZip) {
    status.textContent = '엑셀 기능을 불러오지 못했습니다. 페이지를 새로 고친 뒤 다시 시도하세요.'
    return
  }
  button.disabled = true
  status.textContent = '백업 파일을 만드는 중입니다.'
  try {
    const zip = await buildBackupWorkbook(globalThis.JSZip, saved, uploaded, { labelForPlace })
    const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `PLANT-FIT-백업-${seoulDate.format(new Date())}.xlsx`
    document.body.append(link)
    link.hidden = true
    link.click()
    setTimeout(() => {
      link.remove()
      URL.revokeObjectURL(link.href)
    }, 1000)
    status.textContent = `식물 ${saved.length}개의 기록을 엑셀로 내보냈습니다.`
  } catch {
    status.textContent = '백업 파일을 만들지 못했습니다.'
  } finally {
    button.disabled = false
  }
})

$('#import-workbook').addEventListener('click', async (event) => {
  const fileInput = $('#workbook-file')
  const file = fileInput.files[0]
  if (!file) {
    $('#import-status').textContent = '불러올 엑셀 파일을 먼저 선택하세요.'
    fileInput.focus()
    return
  }
  event.target.disabled = true
  $('#import-status').textContent = '엑셀을 확인하고 있습니다.'
  try {
    const allowed = conditionFields.map((field) => [...field.options].map((option) => option.value))
    const entries = await readPlantWorkbook(file, data.headers.slice(1), allowed)
    localStorage.setItem(workbookKey, JSON.stringify(entries))
    uploaded = entries
    fileInput.value = ''
    let note
    try {
      note = registerUploaded(entries)
    } catch {
      note = '내 식물에 등록하지 못했습니다. 브라우저 저장소 설정을 확인하세요.'
    }
    updateImportStatus(note)
  } catch (error) {
    $('#import-status').textContent = `불러오지 못했습니다. ${error.message || '엑셀 파일을 확인하세요.'}`
  } finally {
    event.target.disabled = false
  }
})
$('#load-recommendations').addEventListener('click', () => {
  const values = new FormData(form)
  const recommendation = findRecommendation({ name: values.get('name'), scientific: values.get('scientific'), guideId: values.get('guideId') })
  if (!recommendation) {
    $('#recommendation-status').textContent = '확인된 추천값이 없습니다. 식물 이름이나 학명을 확인하거나 직접 입력하세요.'
    return
  }
  for (const field of careFields) {
    const input = form.elements.namedItem(field)
    if (!input.value.trim() && recommendation[field]) input.value = recommendation[field]
  }
  const locations = seasonalPlacementFor(recommendation.profile)
  for (const season of seasons) {
    const field = form.elements.namedItem(`placement-${season}`)
    if (!field.value.trim() && locations[season]) field.value = locations[season]
  }
  updateRegistrationPlacement()
  $('#recommendation-status').textContent = `비어 있는 항목에 추천값을 불러왔습니다. 자료 · ${recommendation.source}`
})
$('#close-detail').addEventListener('click', () => $('#plant-detail').close())
$('#create').addEventListener('click', () => openEditor())
$('#calendar-prev').addEventListener('click', () => changeMonth(-1))
$('#calendar-next').addEventListener('click', () => changeMonth(1))
$('#calendar-today').addEventListener('click', () => {
  today = seoulDate.format(new Date())
  selectedDate = today
  calendarMonth = today.slice(0, 7)
  renderCalendar()
  renderSaved()
})
function refreshToday() {
  const current = seoulDate.format(new Date())
  if (today === current) return
  if (selectedDate === today) {
    selectedDate = current
    calendarMonth = current.slice(0, 7)
  }
  today = current
  renderCalendar()
  renderSaved()
  renderHome()
  renderDiary()
  renderVacationBanner()
  if ($('#owned-detail').open) {
    const plant = saved.find((entry) => entry.id === detailPlantId)
    if (plant) openOwnedDetail(plant)
  }
}
setInterval(refreshToday, 30_000)
document.addEventListener('visibilitychange', refreshToday)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshWeather() })
$('#reset-filters').addEventListener('click', () => {
  for (const [, select] of facetSelects) select.value = ''
  $('#catalog-sort').value = ''
  catalogPage = 1
  renderCatalog()
})
for (const selector of ['#source', '#category', '#season', '#search', '#catalog-sort', ...facetSelects.map(([id]) => `#facet-${id}`)]) {
  $(selector).addEventListener('input', () => {
    catalogPage = 1
    renderCatalog()
  })
}

const pages = { collection: '내 식물', library: '식물 도감', recommend: '식물 추천', diagnose: '증상 진단', pests: '병해충 도감', buying: '구매 가이드', vacation: '휴가 모드', labels: 'QR 라벨', spreadsheet: '엑셀 양식', account: '계정' }
function showAccount(mode, focus = false) {
  $('#login-preview').hidden = mode !== 'login'
  $('#signup-preview').hidden = mode !== 'signup'
  if (focus) $(`#${mode}-preview-title`).focus()
}
$('#account-link').addEventListener('click', () => showAccount('login'))
$('#account-signup').addEventListener('click', () => showAccount('signup', true))
$('#account-login').addEventListener('click', () => showAccount('login', true))
function goToPlant(id) {
  const route = `#plant/${encodeURIComponent(id)}`
  if (location.hash !== route) location.hash = route
}

function showPage() {
  const page = location.hash.slice(1)
  const plant = page.startsWith('plant/') ? saved.find(({ id }) => page === `plant/${encodeURIComponent(id)}`) : null
  const active = Object.hasOwn(pages, page) ? page : 'collection'
  if (dashboard.open && detailPlantId !== plant?.id) dashboard.close()
  $('main > header').hidden = Boolean(plant)
  $('#quick-plants').hidden = active !== 'collection'
  for (const id of Object.keys(pages)) {
    $(`#${id}`).hidden = id !== active || (id === 'collection' && Boolean(plant))
    const link = id === 'account' ? $('#account-link') : $(`nav a[href="#${id}"]`)
    if (id === active) link?.setAttribute('aria-current', 'page')
    else link?.removeAttribute('aria-current')
  }
  $('#page-title').textContent = pages[active]
  document.title = `PLANT FIT · ${plant ? plant.nickname || plant.name : pages[active]}`
  if (plant && !dashboard.open) openOwnedDetail(plant)
  if (active === 'diagnose') renderDiagnosis()
  if (active === 'vacation') renderVacation()
  if (active === 'buying') renderBuying()
  if (active === 'labels') renderLabels()
  if (active === 'pests') renderPests()
  if (page.startsWith('plant/') && !plant) $('#message').textContent = '이 브라우저에 저장된 화분 중에서 찾을 수 없습니다. 화분 기록은 브라우저마다 따로 저장됩니다.'
  window.scrollTo(0, 0)
  if (active === 'pests' && focusPest) {
    const target = document.getElementById(`pest-${focusPest}`)
    focusPest = ''
    if (target) {
      target.open = true
      target.scrollIntoView({ block: 'start' })
      target.querySelector('summary').focus({ preventScroll: true })
    }
  }
}
window.addEventListener('hashchange', showPage)
renderCatalog()
renderCalendar()
renderSaved()
renderHome()
renderDiagnosePlants()
renderRecommend()
renderDiary()
renderVacationBanner()
if (uploaded.length) updateImportStatus()
showPage()
refreshWeather()
