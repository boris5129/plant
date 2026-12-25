// 식물 도감 분류 기준: 난이도, 빛, 물, 반려동물, 추위, 습도, 크기, 성장 속도, 뿌리, 공기정화.
// 빛·추위·습도는 농사로 자료(없으면 식물 유형별 기본값), 난이도·물·독성은 beginner.js 기준을 씁니다.
// 크기·성장 속도·공기정화는 아래 속(genus)별 표로 정하고, 표에 없으면 식물 유형으로 추정합니다.
import { beginnerInfo } from './beginner.js'
import { climateFor } from './plant-climate.js'
import { rootInfo, rootForms, rootDepths, rootWets } from './roots.js'

export const airSource = ['NASA 실내 공기정화 식물 연구(1989)', 'https://ntrs.nasa.gov/citations/19930073077']
export const airNote = '연구에 이름이 오른 식물이에요. 실제 집에서는 화분 몇 개의 효과가 환기보다 훨씬 작으니 환기를 함께 하세요.'

// [학명 정규식, 크기 s·m·l, 성장 slow·mid·fast, 공기정화 연구 목록(NASA·Wolverton·농촌진흥청)]
const traits = [
  [/^Monstera deliciosa/i, 'l', 'fast', false],
  [/^Monstera/i, 'm', 'fast', false],
  [/^Epipremnum/i, 'm', 'fast', true],
  [/^Scindapsus/i, 'm', 'mid', false],
  [/^Rhaphidophora/i, 'm', 'fast', false],
  [/^Philodendron (selloum|bipinnatifidum)/i, 'l', 'mid', true],
  [/^Philodendron (hederaceum|oxycardium|scandens|'Brasil')/i, 'm', 'fast', true],
  [/^Philodendron/i, 'm', 'mid', true],
  [/^Syngonium/i, 'm', 'fast', true],
  [/^Aglaonema/i, 'm', 'slow', true],
  [/^Dieffenbachia/i, 'm', 'mid', true],
  [/^Alocasia odora/i, 'l', 'mid', false],
  [/^Alocasia/i, 'm', 'mid', false],
  [/^Anthurium/i, 'm', 'slow', true],
  [/^Spathiphyllum/i, 'm', 'mid', true],
  [/^Zamioculcas/i, 'm', 'slow', false],
  [/^(Dracaena|Sansevieria) (trifasciata|angolensis|stuckyi|cylindrica)|^Sansevieria|^Decora/i, 'm', 'slow', true],
  [/^Dracaena (sanderiana|surculosa)/i, 's', 'mid', false],
  [/^Dracaena (fragrans|deremensis|marginata|reflexa|draco)/i, 'l', 'slow', true],
  [/^Dracaena/i, 'm', 'slow', true],
  [/^(Goeppertia|Calathea)/i, 'm', 'mid', true],
  [/^Maranta/i, 's', 'mid', true],
  [/^(Stromanthe|Ctenanthe)/i, 'm', 'mid', false],
  [/^Ficus elastica/i, 'l', 'mid', true],
  [/^Ficus benjamina/i, 'l', 'mid', true],
  [/^Ficus pumila/i, 's', 'fast', false],
  [/^Ficus (lyrata|benghalensis|umbellata|altissima)/i, 'l', 'mid', false],
  [/^Ficus/i, 'm', 'slow', false],
  [/^Chamaedorea/i, 'm', 'slow', true],
  [/^Rhapis/i, 'm', 'slow', true],
  [/^(Chrysalidocarpus|Dypsis)/i, 'l', 'mid', true],
  [/^(Howea|Phoenix)/i, 'l', 'slow', true],
  [/^Caryota/i, 'l', 'mid', false],
  [/^(Schefflera|Heptapleurum)/i, 'l', 'mid', true],
  [/^Pachira/i, 'l', 'mid', true],
  [/^Ardisia (crenata|pusilla)/i, 's', 'slow', true],
  [/^Ardisia/i, 's', 'slow', false],
  [/^Zamia/i, 'm', 'slow', true],
  [/^Cupressus/i, 'm', 'mid', true],
  [/^Platycerium/i, 'm', 'slow', true],
  [/^Nephrolepis/i, 'm', 'fast', true],
  [/^(Adiantum|Pteris|Hemionitis|Humata|Lemmaphyllum|Selaginella|Davallia)/i, 's', 'mid', false],
  [/^(Asplenium|Cyrtomium|Rumohra|Microsorum|Phlebodium)/i, 'm', 'slow', false],
  [/^Hedera/i, 'm', 'fast', true],
  [/^Chlorophytum/i, 's', 'fast', true],
  [/^Fatsia/i, 'l', 'mid', true],
  [/^Fatshedera/i, 'm', 'mid', false],
  [/^Aspidistra/i, 'm', 'slow', false],
  [/^Peperomia/i, 's', 'slow', false],
  [/^Pilea/i, 's', 'mid', false],
  [/^(Fittonia|Hypoestes|Soleirolia|Gynura|Glecoma|Saxifraga|Muehlenbeckia|Tolmiea)/i, 's', 'fast', false],
  [/^Hoya/i, 'm', 'slow', false],
  [/^(Dischidia|Ceropegia|Senecio|Curio)/i, 's', 'mid', false],
  [/^(Tradescantia|Zebrina|Rhoeo)/i, 's', 'fast', false],
  [/^Begonia/i, 's', 'mid', true],
  [/^(Saintpaulia|Streptocarpus)/i, 's', 'slow', false],
  [/^(Phalaenopsis|Dendrobium)/i, 's', 'slow', true],
  [/^(Cymbidium|Oncidium|Paphiopedilum|Cattleya|Aerides|Calanthe|Bletilla|Haemaria)/i, 's', 'slow', false],
  [/^(Guzmania|Vriesea|Aechmea|Neoregelia)/i, 's', 'slow', true],
  [/^(Tillandsia|Cryptanthus)/i, 's', 'slow', false],
  [/^Kalanchoe/i, 's', 'mid', true],
  [/^Euphorbia pulcherrima/i, 's', 'slow', true],
  [/^Euphorbia/i, 's', 'slow', false],
  [/^Aloe/i, 's', 'slow', true],
  [/^(Crassula|Lithops|Haworthi|Echeveria|Sedum|Aeonium|Opuntia|Echinocactus|Schlumbergera|Epiphyllum|Disocactus|Adenium)/i, 's', 'slow', false],
  [/^Rhipsalis/i, 's', 'mid', false],
  [/^(Beaucarnea|Cycas|Polyscias|Dizygotheca|Codiaeum|Cordyline)/i, 'm', 'slow', false],
  [/^(Yucca|Araucaria|Heteropanax)/i, 'l', 'slow', false],
  [/^Strelitzia nicolai/i, 'l', 'mid', false],
  [/^Strelitzia/i, 'm', 'slow', false],
  [/^Olea/i, 'l', 'slow', false],
  [/^Eucalyptus/i, 'l', 'fast', false],
  [/^Radermachera/i, 'l', 'mid', false],
  [/^Sophora/i, 'm', 'slow', false],
  [/^(Gerbera|Chrysanthemum|Rhododendron|Tulipa)/i, 's', 'mid', true],
  [/^(Salvia rosmarinus|Rosmarinus|Lavandula|Pelargonium|Hippeastrum|Caladium|Aphelandra|Cyclamen|Clivia|Zephyranthes|Iberis)/i, 's', 'mid', false],
  [/^(Ocimum|Mentha|Oxalis|Impatiens|Acalypha|Cyperus)/i, 's', 'fast', false],
  [/^(Acorus|Ophiopogon|Farfugium|Rohdea|Ruscus)/i, 's', 'slow', false],
  [/^(Trachelospermum|Cissus|Mandevilla|Bougainvillea|Clematis|Asparagus)/i, 'm', 'fast', false],
  [/^(Gardenia|Citrus|Camellia|Serissa|Duranta|Ixora|Brunfelsia|Gaultheria|Alpinia|Nerium|Pittosporum|Callistemon|Leptospermum|Pyracantha)/i, 'm', 'slow', false]
]

const groupDefaults = {
  '다육·선인장': ['s', 'slow'], 고사리: ['m', 'mid'], 꽃식물: ['s', 'mid'], 덩굴: ['m', 'fast'],
  관엽: ['m', 'mid'], 야자: ['l', 'slow'], '나무·야자': ['l', 'slow'], 고무나무: ['l', 'mid'], 기타: ['m', 'mid']
}

const labelsOf = (entries) => Object.fromEntries(Object.entries(entries).map(([key, [label]]) => [key, label]))

export const facetLabels = {
  difficulty: { 1: '쉬움(하)', 2: '보통(중)', 3: '어려움(상)' },
  light: { low: '어두운 곳도 가능', medium: '밝은 간접광', high: '밝은 창가 필요' },
  water: { low: '물 적게 (건조에 강함)', mid: '보통 (겉흙 마르면)', high: '자주 (촉촉하게)' },
  pet: { safe: '반려동물 안전(ASPCA)', toxic: '반려동물 주의', unknown: '독성 자료 없음' },
  cold: { hardy: '추위에 강함 (5°C 이하 견딤)', mid: '보통 (7~10°C)', tender: '추위에 약함 (12°C 이상)' },
  humidity: { dry: '건조에 강함', mid: '보통 습도', humid: '높은 습도 필요' },
  size: { s: '소형 (탁상·선반)', m: '중형 (30cm~1m)', l: '대형 (바닥·1m 이상)' },
  growth: { slow: '느리게 자람', mid: '보통 속도', fast: '빨리 자람' },
  rootWet: labelsOf(rootWets),
  rootDepth: labelsOf(rootDepths),
  rootForm: labelsOf(rootForms),
  air: { yes: '공기정화 식물' }
}

// 도감 필터 순서. 값은 facetLabels의 키입니다.
export const facetFilters = [
  ['difficulty', '관리 난이도'], ['light', '필요한 빛'], ['water', '물 주는 빈도'], ['pet', '반려동물'],
  ['cold', '겨울 추위'], ['humidity', '공중 습도'], ['size', '다 자란 크기'], ['growth', '성장 속도'],
  ['rootWet', '과습에 견디는 힘'], ['rootDepth', '뿌리 깊이'], ['rootForm', '뿌리 모양'], ['air', '공기정화']
]

function lightLevel(plant, profile, climate) {
  const light = profile?.light
  if (light) return light.includes('낮은 광도') ? 'low' : light.startsWith('높은 광도') ? 'high' : 'medium'
  if (['succulent', 'herbWarm', 'herbCool', 'citrus', 'vegWarm', 'vegCool', 'temperateFruit', 'temperate', 'bulb'].includes(climate.key)) return 'high'
  return plant.group === '꽃식물' ? 'high' : 'medium'
}

function winterTemp(profile, climate) {
  const match = /(-?\d+)\s*℃/.exec(profile?.winter ?? '')
  if (!match) return climate.minTemp
  return Number(match[1])
}

function humidityLevel(profile, climate) {
  const value = profile?.humidity
  if (value === '40% 미만') return 'dry'
  if (value === '70% 이상') return 'humid'
  if (value) return 'mid'
  return climate.humidityMin <= 30 ? 'dry' : climate.humidityMin >= 50 ? 'humid' : 'mid'
}

const seasonDates = { 봄: '2026-04-15', 여름: '2026-07-15', 가을: '2026-10-15', 겨울: '2026-01-15' }

// 물 빈도는 고른 계절, 고르지 않으면 성장기인 봄 기준입니다.
export function plantFacets(plant, profile, season = '봄') {
  const date = seasonDates[season] ?? seasonDates.봄
  const climate = climateFor(profile?.climateClass ? profile : plant)
  const info = beginnerInfo(plant, profile, date)
  const scientific = plant.scientific?.trim() ?? ''
  const trait = scientific && traits.find(([match]) => match.test(scientific))
  const [size, growth] = trait ? trait.slice(1, 3) : groupDefaults[plant.group] ?? groupDefaults.기타
  const winter = winterTemp(profile, climate)
  const root = rootInfo(plant, profile)
  return {
    info,
    season: seasonDates[season] ? season : '봄',
    difficulty: String(info.difficulty),
    light: lightLevel(plant, profile, climate),
    water: info.water,
    pet: info.toxic === false ? 'safe' : info.toxic === true ? 'toxic' : 'unknown',
    cold: winter <= 5 ? 'hardy' : winter <= 10 ? 'mid' : 'tender',
    winter,
    humidity: humidityLevel(profile, climate),
    size,
    growth,
    rootWet: root.wet,
    rootDepth: root.depth,
    rootForm: root.form,
    air: trait?.[3] ? 'yes' : 'no',
    traitEstimated: !trait
  }
}

export function matchesFacets(facets, filters) {
  return Object.entries(filters).every(([key, value]) => !value || facets[key] === value)
}

// 목록 한 줄에 보여 줄 짧은 표시
export function facetTags(facets) {
  return [
    `난이도 ${facetLabels.difficulty[facets.difficulty]}`,
    { low: '빛 적어도 됨', medium: '간접광', high: '햇빛 많이' }[facets.light],
    { low: '물 적게', mid: '물 보통', high: '물 자주' }[facets.water],
    facets.pet === 'safe' ? '반려동물 안전' : facets.pet === 'toxic' ? '반려동물 주의' : '',
    { s: '소형', m: '중형', l: '대형' }[facets.size],
    facets.air === 'yes' ? '공기정화' : ''
  ].filter(Boolean)
}

// 상세 화면의 '한눈에 보기' 항목
export function facetSummary(facets) {
  return {
    '관리 난이도': `${facetLabels.difficulty[facets.difficulty]}${facets.info.estimated ? ' · 자료로 추정' : ''}`,
    '필요한 빛': facetLabels.light[facets.light],
    '물 주는 빈도': `${facetLabels.water[facets.water]} · ${facets.season} 기준`,
    '반려동물': facets.info.toxicLabel,
    '겨울 추위': `${facetLabels.cold[facets.cold]} · 참고 최저 ${facets.winter}°C`,
    '습도 분류': facetLabels.humidity[facets.humidity],
    '다 자란 크기': `${facetLabels.size[facets.size]}${facets.traitEstimated ? ' · 식물 유형으로 추정' : ''}`,
    '성장 속도': `${facetLabels.growth[facets.growth]}${facets.traitEstimated ? ' · 식물 유형으로 추정' : ''}`,
    '공기정화': facets.air === 'yes' ? airNote : '공기정화 연구 목록에서 확인되지 않았어요.'
  }
}
