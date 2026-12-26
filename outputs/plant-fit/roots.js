// 뿌리 정보: 뿌리 모양(직근성·수염뿌리 등), 뻗는 깊이(천근성·심근성), 과습에 견디는 힘, 분갈이 때 뿌리 민감도와 초보자용 설명.
// 속(genus)·종별 표는 원예 일반 자료를 정리한 참고값이고, 표에 없는 식물은 식물 유형으로 추정합니다.
// 화분에서 키우는 상태가 기준입니다. 땅에 심으면 더 깊고 넓게 뻗을 수 있습니다.
import { climateFor } from './plant-climate.js'

// 뿌리 설명이 잘 된 사이트. [이름, 주소, 무엇을 볼 수 있는지]
export const rootGuides = [
  ['농촌진흥청 농사로 · 실내정원 물 관리하기 (영상)', 'https://www.nongsaro.go.kr/portal/ps/psb/psby/vodPlay.ps?mvpNo=683', '물이 많아 뿌리가 상했을 때 확인하고 고치는 법을 영상으로 알려 줘요.'],
  ['경기도농업기술원 · 나만의 반려식물 키우기 매뉴얼 (PDF)', 'https://nongup.gg.go.kr/wp-content/uploads/sites/2/2026/03/%EB%82%98%EB%A7%8C%EC%9D%98-%EB%B0%98%EB%A0%A4%EC%8B%9D%EB%AC%BC-%ED%82%A4%EC%9A%B0%EA%B8%B0-%EB%A7%A4%EB%89%B4%EC%96%BC.pdf', '뿌리가 숨 쉬는 물주기, 화분 크기 고르기, 분갈이 신호를 정리했어요.'],
  ['농촌진흥청 · 분갈이 방법', 'https://rda.go.kr/webzine/2023/02/sub3-5.html', '썩은 뿌리와 엉킨 뿌리를 어떻게 다루는지 순서대로 볼 수 있어요.'],
  ['미네소타대 · 뿌리의 종류 (영어, 그림 있음)', 'https://open.lib.umn.edu/horticulture/chapter/3-3-roots/', '직근과 수염뿌리의 차이를 그림으로 비교해요.'],
  ['오리건주립대 · 식물의 뿌리와 땅속줄기 (영어)', 'https://extension.oregonstate.edu/catalog/em-9904-vegetative-plant-parts', '뿌리줄기, 알뿌리, 덩이줄기가 어떻게 다른지 설명해요.'],
  ['메릴랜드대 · 물을 너무 많이 준 실내식물 (영어)', 'https://extension.umd.edu/resource/overwatered-indoor-plants', '과습이 왜 뿌리를 상하게 하는지, 어떤 증상이 나타나는지 알려 줘요.'],
  ['아이오와주립대 · 실내식물 뿌리썩음 (영어)', 'https://yardandgarden.extension.iastate.edu/article/2014/02-14/rootrot.html', '건강한 뿌리와 썩은 뿌리를 구별하는 법이 나와요.']
]

const wisc = 'https://hort.extension.wisc.edu/articles/'
const clemson = 'https://hgic.clemson.edu/factsheet/'
const ncsu = 'https://plants.ces.ncsu.edu/plants/'
const nongsaro = (id) => `https://www.nongsaro.go.kr/portal/ps/psz/psza/contentSub.ps?menuId=PS00376&cntntsNo=${id}&totalSearchYn=Y`
const sare = ['SARE 채소 특성표', 'https://projects.sare.org/wp-content/uploads/944820osa-43c-vegetable-characteristics.pdf', '채소별 뿌리 깊이를 얕음·중간·깊음으로 나눈 표예요.']

// 식물별 근거 자료. [학명 정규식, 기관, 주소, 자료에서 확인한 뿌리 내용]. 직접 읽고 확인한 것만 넣습니다.
const rootRefs = [
  [/^Monstera/i, '위스콘신대', `${wisc}monstera-deliciosa/`, '긴 공기뿌리가 나와 나무에 붙어 올라가고, 너무 젖으면 뿌리가 썩을 수 있다고 해요.'],
  [/^Epipremnum/i, '위스콘신대', `${wisc}pothos-epipremmum-aureum/`, '벽에 달라붙는 공기뿌리가 있고, 뿌리썩음은 대부분 과습 때문이라고 해요.'],
  [/^Philodendron/i, '클렘슨대', `${clemson}philodendron-pothos-monstera/`, '흙은 촉촉하되 질척하지 않게 하고, 물에 담가 두지 말라고 해요.'],
  [/^Spathiphyllum/i, '클렘슨대', `${clemson}peace-lily/`, '화분이 약간 꽉 찬 것을 좋아하고, 너무 큰 화분은 뿌리썩음을 부른다고 해요.'],
  [/^Chlorophytum/i, '위스콘신대', `${wisc}spider-plant-chlorophytum-comosum/`, '두툼한 뿌리에 물을 저장하고, 과습하면 뿌리가 썩을 수 있다고 해요.'],
  [/^(Dracaena|Sansevieria) (trifasciata|angolensis|stuckyi)|^Sansevieria/i, '펜실베이니아주립대', 'https://extension.psu.edu/snake-plants-as-houseplants', '과습으로 인한 뿌리썩음이 흔하고, 화분이 꽉 차도 잘 견딘다고 해요.'],
  [/^(Dracaena|Sansevieria) trifasciata/i, '농촌진흥청 농사로', nongsaro(19448), '과습하지 않아도 10℃ 이하에서는 썩을 수 있다고 해요.'],
  [/^Zamioculcas/i, '농촌진흥청 농사로', nongsaro(13186), '수분이 많은 땅속줄기를 가졌고, 과습한 채 추워지면 뿌리가 썩기 쉽다고 해요.'],
  [/^Zamioculcas/i, '클렘슨대', `${clemson}zz-plant/`, '뿌리줄기에 물을 저장해 가뭄에 강하니, 흙이 완전히 마른 뒤 물을 주라고 해요.'],
  [/^Dracaena sanderiana/i, '클렘슨대', 'https://hgic.clemson.edu/how-to-grow-and-care-for-lucky-bamboo-dracaena-sanderiana/', '물과 흙 어디에서나 키울 수 있고, 물은 매주 갈아 주라고 해요.'],
  [/^Alocasia/i, '노스캐롤라이나주립대', `${ncsu}alocasia/`, '알뿌리를 캐서 겨울에 보관할 수 있고, 과습하면 뿌리가 썩을 수 있다고 해요.'],
  [/^(Goeppertia|Calathea) makoyana/i, '노스캐롤라이나주립대', `${ncsu}goeppertia-makoyana/`, '뿌리줄기로 포기를 나눌 수 있고, 젖은 흙을 견디지 못한다고 해요.'],
  [/^Peperomia argyreia|^Peperomia sandersii/i, '노스캐롤라이나주립대', `${ncsu}peperomia-argyraea/`, '화분이 꽉 찬 것을 좋아하고, 과습하면 뿌리가 금방 썩는다고 해요.'],
  [/^Hoya/i, '클렘슨대', `${clemson}indoor-plants-waxflowers-hoya/`, '과습과 너무 큰 화분이 뿌리썩음의 큰 원인이라고 해요.'],
  [/^(Saintpaulia|Streptocarpus ionanthus)/i, '미네소타대', 'https://extension.umn.edu/houseplants/african-violets', '뿌리가 가늘고, 과습으로 인한 뿌리썩음이 죽는 가장 흔한 원인 중 하나라고 해요. 분갈이는 1년에 한 번 권해요.'],
  [/^Schlumbergera/i, '미네소타대', 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/holiday-cacti', '화분이 약간 꽉 차야 꽃이 잘 피고, 젖은 흙에서는 뿌리가 썩기 쉽다고 해요.'],
  [/^(Chamaedorea|Chrysalidocarpus|Dypsis|Howea|Phoenix|Caryota|Rhapis)/i, '클렘슨대', `${clemson}indoor-palms/`, '뿌리가 약해 분갈이 때 다치기 쉽고, 뿌리가 화분에 꽉 찬 상태를 좋아한다고 해요.'],
  [/^Platycerium/i, '위스콘신대', `${wisc}staghorn-fern-platycerium-bifurcatum/`, '나무에 붙어 살고, 갈색 덮개잎이 뿌리를 보호하니 떼지 말라고 해요.'],
  [/^(Davallia|Phlebodium|Microsorum|Nephrolepis|Adiantum|Asplenium|Pteris)/i, '클렘슨대', `${clemson}indoor-ferns/`, '실내 고사리 종류별로 흙을 얼마나 촉촉하게 둘지 알려 주고, 화분에 물이 고이면 뿌리가 상한다고 해요.'],
  [/^(Phalaenopsis|Dendrobium|Cattleya|Oncidium|Cymbidium|Paphiopedilum)/i, '아이오와주립대', 'https://yardandgarden.extension.iastate.edu/how-to/how-repot-orchid', '화분 크기는 잎이 아니라 뿌리 덩어리에 맞추고, 물러진 뿌리는 잘라 내라고 해요.'],
  [/^(Guzmania|Vriesea|Aechmea|Neoregelia|Cryptanthus)/i, '클렘슨대', `${clemson}bromeliads/`, '흙이 젖어 있으면 뿌리가 썩기 쉬우니 물이 빨리 빠지는 흙을 쓰라고 해요.'],
  [/^Tillandsia (usneoides|ionantha)/i, '펜실베이니아주립대', 'https://extension.psu.edu/tillandsias-as-houseplants', '뿌리는 붙잡는 데만 쓰고, 물과 양분은 잎으로 흡수한다고 해요.'],
  [/^Lithops/i, '위스콘신대', `${wisc}living-stones-lithops/`, '직근이 있고 뿌리가 많아 깊이 약 8~13cm 화분을 권해요. 과습이 죽는 가장 큰 원인이라고 해요.'],
  [/^Haworthi/i, '위스콘신대', `${wisc}haworthias-super-succulents-for-small-spaces/`, '대체로 얕은 화분이 좋지만, 뿌리가 굵은 종류는 더 깊은 화분이 필요하다고 해요. 분갈이는 2~3년에 한 번 권해요.'],
  [/^Haworthi(a|opsis) (attenuata|fasciata)/i, '펜실베이니아주립대', 'https://extension.psu.edu/zebra-plant-as-a-houseplant', '얕은 토분이 가장 좋고, 흙이 오래 젖어 있고 빛이 적으면 뿌리가 썩는다고 해요.'],
  [/^Haworthia(?! (attenuata|fasciata))/i, '헨리 쇼 선인장·다육 협회', 'https://hscactus.org/resources/plants-of-the-month/haworthia-2006/', '길고 통통한 뿌리에 물을 저장하고, 더울 때는 뿌리가 줄어들며 몸을 흙 속으로 끌어당긴다고 해요.'],
  [/^Haworthia (truncata|maughanii)/i, 'LLIFLE 다육식물 백과', 'https://www.llifle.com/Encyclopedia/SUCCULENTS/Family/Aloaceae/11538/Haworthia_truncata', '길고 굵은 뿌리 때문에 깊은 화분이 필요하고, 묵은 뿌리가 해마다 일부 죽어 자주 분갈이하라고 해요.'],
  [/^Crassula ovata/i, '클렘슨대', `${clemson}jade-plant/`, '화분이 꽉 찬 채로 몇 년을 잘 살고, 크면 무거운 화분이 필요하다고 해요.'],
  [/^Strelitzia reginae/i, '위스콘신대', `${wisc}bird-of-paradise-strelitzia-reginae/`, '뿌리가 두툼하고, 화분이 꽉 차야 꽃이 더 잘 핀다고 해요.'],
  [/^Cyperus alternifolius/i, '노스캐롤라이나주립대', `${ncsu}cyperus-alternifolius/`, '뿌리가 늘 젖어 있어야 하고, 물에 담가 키울 수도 있다고 해요.'],
  [/^(Acorus gramineus|Zantedeschia aethiopica|Mentha)/i, '클렘슨대', `${clemson}plants-for-damp-or-wet-areas/`, '습하거나 젖은 땅에 심을 만한 식물로 소개해요.'],
  [/^Lavandula/i, '노스캐롤라이나주립대', `${ncsu}lavandula/`, '흙이 너무 젖으면 뿌리가 썩으니 물이 아주 잘 빠지는 흙에 심으라고 해요.'],
  [/^(Salvia rosmarinus|Rosmarinus)/i, '펜실베이니아주립대', 'https://extension.psu.edu/herb-garden-plants-rosemary', '젖은 흙에 약하고, 빨리 마르는 토분이 좋다고 해요.'],
  [/^Vaccinium/i, '오리건주립대', 'https://extension.oregonstate.edu/catalog/how-blueberry-plants-develop-grow', '가늘고 얕은 뿌리를 가졌고, 절반 이상이 겉흙 30cm 안에 있다고 해요.'],
  [/^Rhododendron/i, '클렘슨대', `${clemson}azalea-rhododendron-diseases/`, '물이 잘 안 빠지는 흙에서 뿌리썩음병이 잘 생긴다고 해요.'],
  [/^Persea/i, '캘리포니아대', 'https://ucanr.edu/county/cooperative-extension-ventura-county/answers-frequently-asked-questions-about-avocados', '뿌리 대부분이 겉흙 20cm 안에 있고, 뿌리썩음은 물을 많이 준 경우에 더 흔하다고 해요.'],
  [/^Persea/i, '뉴질랜드 아보카도협회', 'https://industry.nzavocado.co.nz/grow/roots/', '얕은 잔뿌리가 대부분이고 잘 부러지며 뿌리털이 없어요. 흙 속 산소가 부족하면 쉽게 상한다고 해요.'],
  [/^Persea/i, '플로리다대', 'https://ask.ifas.ufl.edu/en/publication/MG213', '물에 잠기거나 물이 잘 안 빠지는 흙을 견디지 못한다고 해요. 화분에 오래 두면 중심 뿌리가 안쪽을 빙빙 돌 수 있다고 해요.'],
  [/^(Abelmoschus|Solanum|Capsicum|Cucumis|Cucurbita|Daucus|Raphanus|Phaseolus|Pisum|Lactuca|Spinacia|Petroselinum|Brassica oleracea|Allium sativum|Ipomoea|Fragaria)/i, ...sare]
]

// [이름, 짧은 표시, 쉬운 설명]
export const rootForms = {
  tap: ['직근성 (곧은 중심 뿌리)', '직근성', '당근처럼 굵은 뿌리 하나가 아래로 곧게 내려가고, 옆으로 잔뿌리가 나요. 중심 뿌리가 끊기면 회복이 더뎌요.'],
  fibrous: ['수염뿌리·잔뿌리형', '잔뿌리형', '대파 뿌리처럼 가는 뿌리 여러 가닥이 사방으로 퍼져요. 물과 양분을 주로 이 잔뿌리로 마셔요.'],
  rhizome: ['뿌리줄기형 (땅속줄기)', '뿌리줄기형', '생강처럼 옆으로 기는 땅속줄기에서 새순과 잔뿌리가 나와요. 옆으로 번지며 포기가 늘어나요.'],
  bulb: ['알뿌리형 (구근)', '알뿌리형', '양파나 감자처럼 흙 속 덩어리에 물과 양분을 저장해요. 덩어리가 오래 젖어 있으면 무르기 쉬워요.'],
  storage: ['굵은 저장 뿌리형', '저장 뿌리형', '고구마처럼 통통한 뿌리에 물을 모아 둬요. 며칠 물을 걸러도 버티지만 계속 젖어 있으면 썩기 쉬워요.'],
  climber: ['덩굴 공기뿌리형', '공기뿌리형', '흙 속 뿌리 말고도 줄기 마디에서 뿌리가 나와 벽이나 지지대를 붙잡아요. 줄기에 난 뿌리는 병이 아니니 자르지 않아도 돼요.'],
  aerial: ['착생 뿌리형 (나무에 붙어 사는 뿌리)', '착생형', '자연에서는 흙이 아니라 나무나 바위에 붙어 살아요. 뿌리가 숨을 많이 쉬어서 촘촘한 흙보다 바크처럼 틈이 많은 재료가 맞아요.']
}

export const rootDepths = {
  shallow: ['천근성 (얕게 뻗음)', '천근성', '뿌리가 흙 윗부분에 옆으로 퍼져요. 깊은 화분에 심으면 아래쪽 흙이 마르지 않아 과습이 오기 쉬워요.'],
  mid: ['중간 깊이', '중간 깊이', '너무 얕지도 깊지도 않게 뻗어요. 대부분의 실내 화분에서 무난하게 자라는 깊이예요.'],
  deep: ['심근성 (깊게 뻗음)', '심근성', '뿌리가 아래로 깊이 내려가요. 얕은 화분에서는 뿌리가 바닥에 막혀 잘 자라지 못해요.']
}

export const rootWets = {
  weak: ['과습에 약함', '과습에 약함', '흙이 며칠씩 젖어 있으면 뿌리가 숨을 못 쉬어 썩기 쉬워요. 물이 헷갈리는 날에는 주지 않는 쪽이 안전해요.'],
  mid: ['과습에 보통', '과습 보통', '한두 번 많이 준 정도는 견디지만, 늘 젖어 있으면 뿌리가 상해요. 받침에 고인 물은 바로 버려 주세요.'],
  strong: ['과습에 강한 편', '과습에 강함', '물가나 축축한 땅에서도 사는 식물이라 젖은 흙을 잘 견뎌요. 그래도 고인 물이 썩지 않게 자주 갈아 주세요.']
}

export const rootRepots = {
  sensitive: ['뿌리를 건드리면 싫어해요', '분갈이 때 흙을 털지 말고, 뿌리와 흙이 붙은 덩어리 그대로 옮겨 주세요. 꼭 필요할 때만 하는 편이 좋아요.'],
  normal: ['보통이에요', '엉킨 뿌리만 살살 풀고, 썩은 뿌리는 깨끗한 가위로 잘라 낸 뒤 심어 주세요.'],
  snug: ['화분이 조금 좁아도 괜찮아요', '서둘러 큰 화분으로 옮기지 않아도 돼요. 뿌리가 배수 구멍으로 나올 때 한 치수만 큰 화분으로 옮기세요.']
}

// [학명 정규식, 모양, 깊이, 과습, 분갈이, 이 식물만의 설명]. 위에 있는 줄이 먼저 적용됩니다.
const roots = [
  [/^Philodendron gloriosum/i, 'rhizome', 'shallow', 'weak', 'normal', '흙 위를 기어가는 줄기에서 뿌리가 나와요. 줄기를 흙에 묻지 말고, 옆으로 긴 화분에 심어 주세요.'],
  [/^Philodendron ('Xanadu'|'Congo'|'Birkin'|selloum|bipinnatifidum|goeldii)/i, 'fibrous', 'mid', 'weak', 'snug', '줄기 아래쪽에서 굵은 공기뿌리가 나올 수 있어요. 정상이니 그대로 두거나 흙으로 이끌어 주세요.'],
  [/^(Monstera|Philodendron|Syngonium|Rhaphidophora)/i, 'climber', 'mid', 'mid', 'normal', '줄기에서 나온 공기뿌리는 지지대나 흙 쪽으로 이끌어 주면 더 튼튼하게 자라요.'],
  [/^(Epipremnum|Scindapsus)/i, 'climber', 'shallow', 'mid', 'normal', '마디에 있는 작은 돌기가 공기뿌리예요. 이 마디를 포함해 잘라 물에 꽂으면 뿌리가 나요.'],
  [/^Alocasia (odora|macrorrhizos|cucullata)/i, 'bulb', 'mid', 'mid', 'normal', '굵은 땅속 덩이줄기에서 뿌리가 나와요. 덩이줄기가 물러지지 않게 물 빠짐이 좋은 흙에 심어 주세요.'],
  [/^Alocasia/i, 'bulb', 'shallow', 'weak', 'snug', '뿌리 주변에 작은 알뿌리(자구)가 생겨요. 겨울에 잎이 져도 알뿌리가 단단하면 봄에 다시 나올 수 있어요.'],
  [/^Caladium/i, 'bulb', 'shallow', 'weak', 'normal', '겨울에 잎이 지고 알뿌리로 쉬어요. 쉬는 동안에는 물을 거의 주지 마세요.'],
  [/^Zantedeschia aethiopica/i, 'rhizome', 'mid', 'strong', 'normal', '물가에서 자라는 칼라라 젖은 흙도 견뎌요. 색깔 있는 다른 칼라는 과습에 약하니 구별해 주세요.'],
  [/^Zantedeschia/i, 'bulb', 'mid', 'weak', 'normal'],
  [/^Zamioculcas/i, 'rhizome', 'shallow', 'weak', 'snug', '흙 속에 감자처럼 생긴 덩어리가 있어 물을 저장해요. 물을 자주 주거나, 젖은 채로 추워지면 썩기 쉬워요.'],
  [/^Anthurium/i, 'aerial', 'shallow', 'weak', 'normal', '굵은 뿌리가 흙 위로 드러나기도 해요. 바크나 펄라이트를 넉넉히 섞은 흙이 좋아요.'],
  [/^Spathiphyllum/i, 'fibrous', 'shallow', 'mid', 'snug', '촉촉한 흙을 좋아하지만 고인 물은 싫어해요. 뿌리가 상해도 잎이 처지니, 처졌을 때는 흙이 말랐는지 먼저 만져 보세요.'],
  [/^Aglaonema/i, 'fibrous', 'shallow', 'mid', 'snug'],
  [/^Dieffenbachia/i, 'fibrous', 'mid', 'mid', 'normal'],
  [/^(Dracaena|Sansevieria) (trifasciata|angolensis|stuckyi|cylindrica)|^Sansevieria/i, 'rhizome', 'shallow', 'weak', 'snug', '굵은 땅속줄기가 옆으로 뻗으며 새 촉이 나와요. 낮고 무거운 화분이 좋고, 10°C 아래로 추워지면 썩기 쉬우니 겨울에는 더 말려 주세요.'],
  [/^Dracaena sanderiana/i, 'fibrous', 'mid', 'strong', 'normal', '물에 꽂아 키울 수 있을 만큼 물에 강해요. 물에서 키우면 일주일에 한 번쯤 물을 갈아 주세요.'],
  [/^Dracaena/i, 'fibrous', 'mid', 'weak', 'normal', '뿌리가 주황빛을 띠는 경우가 많아요. 만졌을 때 단단하면 건강한 뿌리예요.'],
  [/^(Goeppertia|Calathea|Ctenanthe|Stromanthe|Maranta)/i, 'rhizome', 'shallow', 'weak', 'normal', '뿌리가 가늘고 얕아 바싹 마르는 것도, 흠뻑 젖어 있는 것도 싫어해요. 살짝 촉촉한 상태가 좋아요.'],
  [/^Ficus (pumila|thunbergii)/i, 'climber', 'shallow', 'mid', 'normal'],
  [/^Ficus carica/i, 'fibrous', 'mid', 'weak', 'normal', '뿌리가 옆으로 힘차게 뻗어요. 화분에서 뿌리 자리를 조금 좁게 두면 열매가 더 잘 맺히기도 해요.'],
  [/^Ficus/i, 'fibrous', 'mid', 'weak', 'snug', '뿌리가 튼튼하고 빨리 자라 배수 구멍으로 나오기도 해요. 그때가 분갈이 신호예요.'],
  [/^Rhapis/i, 'rhizome', 'mid', 'mid', 'sensitive', '땅속줄기로 포기가 늘어나요. 포기를 나눌 때가 아니면 뿌리를 건드리지 마세요.'],
  [/^(Chamaedorea|Chrysalidocarpus|Dypsis|Howea|Phoenix|Caryota)/i, 'fibrous', 'mid', 'mid', 'sensitive', '야자 뿌리는 약해서 잘 다쳐요. 화분이 꽉 찬 것도 좋아하니 2~3년에 한 번, 뿌리를 풀지 말고 그대로 옮기세요.'],
  [/^Pachira/i, 'fibrous', 'mid', 'mid', 'normal', '자연에서는 물가에 살지만, 화분에서는 통통한 줄기 밑동이 과습으로 물러지기 쉬워요. 밑동을 눌러 단단한지 확인하세요.'],
  [/^(Platycerium)/i, 'aerial', 'shallow', 'weak', 'normal', '뿌리는 갈색 덮개잎 뒤에 숨어 있어요. 덮개잎은 시든 잎이 아니니 떼지 마세요.'],
  [/^(Asplenium|Lemmaphyllum)/i, 'aerial', 'shallow', 'weak', 'normal'],
  [/^(Davallia|Humata|Phlebodium|Microsorum)/i, 'rhizome', 'shallow', 'weak', 'normal', '흙 위로 기는 털 있는 줄기가 뿌리줄기예요. 흙에 묻으면 썩으니 겉에 드러나게 두세요.'],
  [/^Adiantum/i, 'rhizome', 'shallow', 'mid', 'sensitive', '실처럼 가는 뿌리라 한 번 바싹 마르면 잎이 금방 말라요. 살짝 촉촉하게 유지하세요.'],
  [/^(Nephrolepis|Pteris|Hemionitis|Cyrtomium|Rumohra)/i, 'rhizome', 'shallow', 'mid', 'normal', '검고 가는 뿌리가 정상이에요. 색만 보고 썩었다고 생각하지 말고, 만져서 단단한지 확인하세요.'],
  [/^Selaginella/i, 'fibrous', 'shallow', 'mid', 'normal'],
  [/^Hedera/i, 'climber', 'shallow', 'mid', 'normal', '줄기의 짧은 뿌리로 벽에 달라붙어요. 벽지나 페인트가 상할 수 있으니 떨어뜨려 두세요.'],
  [/^Chlorophytum/i, 'storage', 'mid', 'mid', 'snug', '하얗고 통통한 뿌리가 물 주머니예요. 빨리 자라서 뿌리가 흙 위로 밀고 올라오면 분갈이할 때예요.'],
  [/^Aspidistra/i, 'rhizome', 'shallow', 'mid', 'sensitive', '천천히 자라고 뿌리를 건드리는 것을 싫어해요. 몇 년 그대로 두어도 괜찮아요.'],
  [/^(Hoya)/i, 'climber', 'shallow', 'weak', 'snug', '화분이 꽉 차야 꽃이 잘 피는 편이에요. 줄기에서 난 뿌리는 그대로 두세요.'],
  [/^Peperomia/i, 'fibrous', 'shallow', 'weak', 'snug', '뿌리가 작고 가늘어요. 식물 크기보다 작다 싶은 화분이 오히려 안전해요.'],
  [/^(Dischidia|Nematanthus)/i, 'aerial', 'shallow', 'weak', 'snug'],
  [/^Ceropegia/i, 'bulb', 'shallow', 'weak', 'snug', '줄기에 달린 콩알 같은 것도 작은 알뿌리예요. 흙에 올려 두면 뿌리가 나요.'],
  [/^(Senecio|Curio|Pilea|Gynura)/i, 'fibrous', 'shallow', 'weak', 'normal'],
  [/^(Fittonia|Hypoestes|Soleirolia|Glecoma|Saxifraga|Muehlenbeckia|Tolmiea|Tradescantia|Zebrina|Rhoeo|Acalypha|Impatiens|Aphelandra)/i, 'fibrous', 'shallow', 'mid', 'normal'],
  [/^Begonia rex/i, 'rhizome', 'shallow', 'weak', 'snug', '흙 표면을 기는 통통한 줄기에서 뿌리가 나와요. 줄기를 깊이 묻지 마세요.'],
  [/^(Saintpaulia|Streptocarpus)/i, 'fibrous', 'shallow', 'weak', 'normal', '뿌리가 아주 가늘어요. 작은 화분에 심고, 1년에 한 번쯤 새 흙으로 갈아 주세요.'],
  [/^Begonia/i, 'fibrous', 'shallow', 'weak', 'snug', '뿌리가 아주 가늘어요. 작은 화분에 심고, 물은 흙이 살짝 마른 뒤에 주세요.'],
  [/^(Phalaenopsis|Aerides)/i, 'aerial', 'shallow', 'weak', 'snug', '뿌리가 은빛이면 마른 것, 초록이면 물을 머금은 거예요. 화분 밖으로 나온 뿌리는 자르지 마세요.'],
  [/^(Dendrobium|Cattleya|Oncidium)/i, 'aerial', 'shallow', 'weak', 'snug', '통통한 줄기 밑동에 물을 저장해요. 일반 흙 말고 바크나 수태에 심어 주세요.'],
  [/^Cymbidium/i, 'storage', 'mid', 'weak', 'snug', '굵고 하얀 뿌리라 폭이 좁고 깊은 난 화분에 많이 심어요.'],
  [/^(Calanthe|Bletilla)/i, 'bulb', 'shallow', 'weak', 'normal'],
  [/^Haemaria/i, 'rhizome', 'shallow', 'weak', 'normal'],
  [/^Paphiopedilum/i, 'fibrous', 'shallow', 'weak', 'normal', '뿌리 수가 많지 않아 하나하나가 소중해요. 분갈이할 때 부러뜨리지 않게 조심하세요.'],
  [/^Tillandsia (usneoides|ionantha)/i, 'aerial', 'shallow', 'weak', 'normal', '물을 뿌리가 아니라 잎으로 마셔요. 흙에 심지 말고, 물을 준 뒤에는 거꾸로 털어 말려 주세요.'],
  [/^(Tillandsia|Guzmania|Vriesea|Aechmea|Neoregelia)/i, 'aerial', 'shallow', 'weak', 'snug', '뿌리는 주로 몸을 붙잡는 역할이에요. 흙은 살짝만 촉촉하게 두세요.'],
  [/^Lithops/i, 'tap', 'deep', 'weak', 'sensitive', '몸은 작아도 뿌리는 길어요. 작다고 납작한 화분에 심지 말고 깊이 8~13cm쯤 되는 화분을 고르세요.'],
  [/^Sulcorebutia/i, 'tap', 'deep', 'weak', 'sensitive', '작은 몸 아래에 무처럼 굵은 뿌리가 있어요. 깊이가 있는 화분이 좋아요.'],
  [/^Adenium/i, 'storage', 'mid', 'weak', 'normal', '통통한 밑동과 뿌리가 물통이에요. 밑동이 말랑해지면 물을 멈추고 뿌리를 확인하세요.'],
  [/^Haworthia (truncata|maughanii)/i, 'storage', 'deep', 'weak', 'normal', '굵고 긴 뿌리가 몸을 흙 속으로 끌어당겨요. 묵은 뿌리는 해마다 일부 죽으니 분갈이할 때 떼어 내세요.'],
  [/^Haworthi(a|opsis) (attenuata|fasciata)/i, 'storage', 'shallow', 'weak', 'normal', '얕은 토분이 잘 맞아요. 천천히 자라니 2~3년에 한 번 새 흙으로 갈아 주면 충분해요.'],
  [/^Haworthi/i, 'storage', 'shallow', 'weak', 'normal', '통통한 뿌리가 물을 저장하고, 더울 때는 줄어들며 몸을 흙 쪽으로 끌어당겨요. 대부분 얕은 화분이 맞지만, 꺼냈을 때 뿌리가 굵고 길면 조금 더 깊은 화분에 심어 주세요.'],
  [/^(Schlumbergera|Epiphyllum|Disocactus|Rhipsalis)/i, 'aerial', 'shallow', 'weak', 'snug', '사막이 아니라 숲의 나무에 붙어 사는 선인장이에요. 물 빠짐이 좋은 흙이 꼭 필요해요.'],
  [/^(Crassula|Kalanchoe|Aloe)/i, 'fibrous', 'shallow', 'weak', 'snug', '뿌리에 비해 위쪽이 무거워 넘어지기 쉬워요. 낮고 무거운 화분이 좋아요.'],
  [/^(Echeveria|Sedum|Aeonium|Pachyveria|Conophytum|Opuntia|Echinocactus|Portulaca|Euphorbia)/i, 'fibrous', 'shallow', 'weak', 'normal'],
  [/^(Ornithogalum|Drimia)/i, 'bulb', 'shallow', 'weak', 'normal', '잎이 지고 쉬는 동안에는 물을 거의 끊어 주세요.'],
  [/^Talinum/i, 'storage', 'mid', 'weak', 'normal'],
  [/^Beaucarnea/i, 'fibrous', 'shallow', 'weak', 'snug', '볼록한 밑동에 물을 저장해요. 밑동은 흙 위로 보이게 심어 주세요.'],
  [/^(Zamia|Cycas)/i, 'storage', 'mid', 'weak', 'snug'],
  [/^Strelitzia/i, 'storage', 'mid', 'mid', 'snug', '굵고 살찐 뿌리가 화분을 꽉 채워요. 뿌리 힘이 세서 약한 화분은 깨지기도 해요.'],
  [/^Olea/i, 'fibrous', 'mid', 'weak', 'normal', '건조에는 강해도 젖은 흙에는 약해요. 흙에 마사토나 펄라이트를 넉넉히 섞어 주세요.'],
  [/^Eucalyptus/i, 'tap', 'deep', 'mid', 'sensitive', '뿌리를 다치면 갑자기 마를 수 있어요. 어릴 때 넉넉히 깊은 화분으로 옮기고 이후에는 덜 건드리세요.'],
  [/^Araucaria/i, 'tap', 'deep', 'mid', 'sensitive'],
  [/^Sophora/i, 'fibrous', 'mid', 'weak', 'sensitive'],
  [/^(Salvia rosmarinus|Rosmarinus)/i, 'tap', 'deep', 'weak', 'sensitive', '건조한 바닷가 언덕이 고향이라 젖은 흙을 가장 싫어해요. 깊은 토분에 물 빠짐 좋은 흙으로 심어 주세요. 꺾꽂이로 키운 모종은 잔뿌리가 더 많아요.'],
  [/^Lavandula/i, 'fibrous', 'mid', 'weak', 'sensitive', '장마철 과습으로 가장 많이 죽어요. 통풍이 되는 토분을 추천해요.'],
  [/^(Thymus|Origanum|Pelargonium|Plectranthus)/i, 'fibrous', 'shallow', 'weak', 'normal'],
  [/^Mentha/i, 'rhizome', 'shallow', 'strong', 'normal', '땅속줄기가 옆으로 아주 빠르게 번져요. 다른 식물과 한 화분에 심지 마세요.'],
  [/^Ocimum/i, 'fibrous', 'shallow', 'mid', 'normal'],
  [/^(Cyperus)/i, 'rhizome', 'shallow', 'strong', 'normal', '물가 식물이라 받침에 물이 조금 있어도 괜찮아요. 오히려 바싹 마르면 잎 끝이 갈색이 돼요.'],
  [/^Acorus/i, 'rhizome', 'shallow', 'strong', 'normal', '냇가 바위틈에서 사는 식물이라 늘 촉촉한 것이 좋아요.'],
  [/^Pinguicula/i, 'fibrous', 'shallow', 'mid', 'normal', '뿌리가 아주 짧고 약해요. 비료를 넣지 않은 흙에 심어 주세요.'],
  [/^Ophiopogon/i, 'storage', 'shallow', 'mid', 'normal', '뿌리 끝에 작은 덩어리가 달려 물을 저장해요.'],
  [/^(Farfugium|Rohdea|Ruscus|Alpinia)/i, 'rhizome', 'shallow', 'mid', 'normal'],
  [/^Trachelospermum/i, 'climber', 'mid', 'mid', 'normal'],
  [/^Bougainvillea/i, 'fibrous', 'shallow', 'weak', 'sensitive', '뿌리가 가늘어 잘 끊어져요. 화분이 조금 좁고 흙이 마른 듯해야 꽃이 잘 피어요.'],
  [/^Clematis/i, 'storage', 'deep', 'mid', 'sensitive', '뿌리는 시원하고 그늘진 것을 좋아해요. 화분 겉을 가려 주면 여름을 나기 쉬워요.'],
  [/^Asparagus/i, 'storage', 'mid', 'weak', 'snug', '뿌리에 물주머니 같은 덩어리가 있어요. 병이 아니니 떼지 마세요.'],
  [/^Clivia/i, 'storage', 'mid', 'weak', 'snug', '굵고 하얀 뿌리가 꽉 찬 화분에서 꽃이 잘 피어요.'],
  [/^Mandevilla/i, 'storage', 'mid', 'weak', 'normal'],
  [/^(Hippeastrum)/i, 'bulb', 'mid', 'weak', 'snug', '알뿌리의 위쪽 3분의 1은 흙 밖으로 나오게 심어 주세요.'],
  [/^Cyclamen/i, 'bulb', 'shallow', 'weak', 'normal', '알뿌리 윗부분을 흙 위로 내놓고, 물은 가장자리나 받침으로 주세요.'],
  [/^(Tulipa|Narcissus|Hyacinthus)/i, 'bulb', 'mid', 'weak', 'normal', '꽃이 진 뒤 잎이 누렇게 마를 때까지 두면 알뿌리에 양분이 모여요.'],
  [/^(Zephyranthes|Oxalis)/i, 'bulb', 'shallow', 'weak', 'normal'],
  [/^(Rhododendron|Vaccinium)/i, 'fibrous', 'shallow', 'weak', 'normal', '머리카락처럼 가는 뿌리가 겉흙 가까이에 있어요. 바싹 말라도, 물에 잠겨도 금방 상하니 겉흙을 살짝 촉촉하게 두세요.'],
  [/^(Camellia)/i, 'fibrous', 'shallow', 'weak', 'sensitive'],
  [/^(Gardenia|Citrus)/i, 'fibrous', 'shallow', 'weak', 'normal', '물을 빨아들이는 잔뿌리가 겉흙 가까이에 많아요. 겉흙을 깊게 파거나 긁지 마세요.'],
  [/^Persea/i, 'fibrous', 'shallow', 'weak', 'sensitive', '씨앗에서 난 싹은 중심 뿌리가 먼저 내려가고, 물은 주로 얕은 잔뿌리로 마셔요. 잔뿌리가 잘 부러지니 살살 다루고, 뿌리가 화분 안을 빙빙 돌기 전에 옮겨 주세요.'],
  [/^Hydrangea/i, 'fibrous', 'shallow', 'mid', 'normal', '뿌리가 얕아 여름에 금방 말라요. 겉흙을 바크로 덮어 주면 좋아요.'],
  [/^(Rosa|Vitis)/i, 'fibrous', 'deep', 'weak', 'normal', '깊은 화분일수록 여름을 잘 버텨요.'],
  [/^Fragaria/i, 'fibrous', 'shallow', 'weak', 'normal', '잎이 모여 나는 가운데 부분(관부)을 흙에 묻지 마세요.'],
  [/^Gerbera/i, 'fibrous', 'mid', 'weak', 'sensitive', '잎이 모여 나는 가운데 부분을 흙에 묻으면 썩기 쉬워요.'],
  // 채소: 깊이는 SARE 채소 뿌리 깊이 표(얕음 30~45cm, 중간 45~60cm, 깊음 60cm 이상, 밭 기준)를 따릅니다.
  [/^Daucus/i, 'tap', 'mid', 'weak', 'sensitive', '우리가 먹는 부분이 바로 직근이에요. 옮겨 심으면 갈라지니 씨앗을 제자리에 뿌리고, 깊이 30cm 정도의 화분을 쓰세요.'],
  [/^Raphanus/i, 'tap', 'shallow', 'weak', 'sensitive', '먹는 부분이 직근이라 옮겨 심지 말고 제자리에 씨를 뿌리세요. 김장무처럼 큰 무는 더 깊은 화분이 필요해요.'],
  [/^Abelmoschus/i, 'tap', 'deep', 'mid', 'sensitive', '곧은 뿌리가 깊게 내려가요. 모종이 어릴 때 흙덩이째 옮기세요.'],
  [/^Solanum lycopersicum/i, 'tap', 'deep', 'mid', 'normal', '줄기를 흙에 묻으면 거기서도 뿌리가 나와요. 모종을 조금 깊게 심으면 더 튼튼해져요.'],
  [/^Solanum melongena/i, 'tap', 'mid', 'mid', 'normal'],
  [/^Solanum tuberosum/i, 'bulb', 'shallow', 'weak', 'normal', '감자는 뿌리가 아니라 땅속줄기가 부푼 거예요. 자라면서 흙을 북돋아 덮어 주세요.'],
  [/^Capsicum/i, 'tap', 'mid', 'weak', 'normal'],
  [/^(Cucumis|Cucurbita)/i, 'tap', 'mid', 'weak', 'sensitive', '뿌리가 끊기면 몸살이 커요. 모종 흙덩이를 부수지 말고 심으세요.'],
  [/^(Phaseolus|Pisum)/i, 'tap', 'mid', 'weak', 'sensitive', '뿌리에 달린 작은 혹은 양분을 만드는 세균의 집이에요. 병이 아니니 떼지 마세요.'],
  [/^(Lactuca|Spinacia|Petroselinum)/i, 'tap', 'shallow', 'mid', 'sensitive', '중심 뿌리는 있지만 길지 않아서 깊은 화분이 아니어도 돼요.'],
  [/^(Coriandrum)/i, 'tap', 'mid', 'weak', 'sensitive', '옮겨 심으면 스트레스로 꽃대가 빨리 올라와요. 씨앗을 제자리에 뿌리세요.'],
  [/^Eruca/i, 'tap', 'shallow', 'mid', 'sensitive'],
  [/^Brassica oleracea var\. (sabellica|acephala)/i, 'fibrous', 'mid', 'mid', 'normal'],
  [/^Brassica/i, 'fibrous', 'shallow', 'mid', 'normal'],
  [/^Allium sativum/i, 'bulb', 'shallow', 'weak', 'normal'],
  [/^Allium/i, 'fibrous', 'shallow', 'weak', 'normal'],
  [/^Ipomoea/i, 'storage', 'deep', 'weak', 'normal', '고구마는 뿌리가 통통해진 거예요. 깊고 큰 화분에 물 빠짐 좋은 흙으로 심으세요.'],
  [/^(Petunia|Tagetes|Viola|Chrysanthemum|Iberis)/i, 'fibrous', 'shallow', 'weak', 'normal'],
  [/^(Ardisia|Fatsia|Fatshedera)/i, 'fibrous', 'shallow', 'mid', 'normal'],
  [/^(Heptapleurum|Schefflera|Codiaeum|Cordyline|Breynia|Perilla|Jasminum|Hibiscus|Malus)/i, 'fibrous', 'mid', 'mid', 'normal'],
  [/^(Yucca|Radermachera|Polyscias|Cissus|Lantana|Laurus|Punica|Cryptanthus)/i, 'fibrous', 'mid', 'weak', 'normal']
]

const climateDefaults = {
  succulent: ['fibrous', 'shallow', 'weak', 'normal'], epiphyticCactus: ['aerial', 'shallow', 'weak', 'snug'],
  fern: ['rhizome', 'shallow', 'mid', 'normal'], bulb: ['bulb', 'mid', 'weak', 'normal'],
  herbWarm: ['fibrous', 'mid', 'weak', 'normal'], herbCool: ['fibrous', 'shallow', 'mid', 'normal'],
  vegWarm: ['fibrous', 'mid', 'mid', 'normal'], vegCool: ['fibrous', 'shallow', 'mid', 'normal']
}
const groupDefaults = {
  '다육·선인장': climateDefaults.succulent, 고사리: climateDefaults.fern, 덩굴: ['climber', 'mid', 'mid', 'normal'],
  꽃식물: ['fibrous', 'shallow', 'weak', 'normal']
}

export function rootInfo(plant, profile) {
  const scientific = (plant?.scientific || profile?.scientific || '').trim()
  const match = scientific ? roots.find(([science]) => science.test(scientific)) : null
  const [form, depth, wet, repot, note = ''] = match ? match.slice(1)
    : groupDefaults[plant?.group ?? profile?.group] ?? climateDefaults[climateFor(plant).key] ?? ['fibrous', 'mid', 'mid', 'normal']
  const refs = rootRefs.filter(([science]) => science.test(scientific)).map(([, label, url, text]) => [label, url, text])
  // 씨앗에서 키운 아보카도는 잔뿌리가 얕아도 중심 뿌리가 내려가므로 낮은 화분을 권하지 않습니다.
  const pot = /^Persea/i.test(scientific) ? '배수 구멍이 있는 보통 깊이의 화분을 고르세요. 지금 뿌리 덩어리보다 한 치수만 큰 것이 좋아요. 너무 크면 흙이 오래 젖어 있어요.' : ''
  return { form, depth, wet, repot, note, refs, pot, estimated: !match, soilless: /^Tillandsia (usneoides|ionantha)/i.test(scientific) }
}

const potTips = {
  shallow: '높이보다 너비가 넓은 낮은 화분을 고르세요. 깊은 화분밖에 없다면 물이 잘 빠지는 흙을 쓰고, 물을 더 드물게 주세요.',
  mid: '높이와 너비가 비슷한 보통 화분이면 돼요. 지금 뿌리 덩어리보다 손가락 한두 마디 정도만 큰 것을 고르세요.',
  deep: '너비보다 높이가 있는 깊은 화분을 고르세요. 바닥에 배수 구멍이 꼭 있어야 해요.'
}
const waterTips = {
  weak: {
    low: '물을 준 뒤 화분 속까지 말랐는지 나무젓가락으로 확인하고 다음 물을 주세요. 펄라이트나 마사토를 섞으면 흙이 빨리 말라요.',
    mid: '손가락을 2~3cm 넣어 보고 말랐을 때만 흠뻑 주세요. 받침에 고인 물은 바로 버리고, 펄라이트를 섞어 물이 잘 빠지게 하세요.',
    high: '바싹 말리면 안 되지만 젖어 있어도 안 돼요. 겉흙이 마르기 시작하면 흠뻑 주고, 받침에 고인 물은 바로 버리세요.'
  },
  mid: '화분 아래로 물이 나올 때까지 흠뻑 주고, 30분 뒤 받침에 남은 물을 버리세요.',
  strong: '흙이 바싹 마르지 않게 챙기는 것이 더 중요해요. 물을 자주 줘도 되지만 배수 구멍은 막히지 않게 하세요.'
}

// 초보자가 바로 따라 할 수 있는 세 가지 행동
// 뿌리 안내에 쓸 물 요구. 다육 종류는 늘 속까지 말리고, 성장기에 촉촉해야 하는 식물은 겨울에도 속까지 말리지 않습니다.
export function rootNeed(plant, current, growing) {
  if (climateFor(plant).key === 'succulent') return 'low'
  return current === 'low' && growing === 'high' ? 'mid' : current
}

// need는 beginner.js의 물 요구(low·mid·high)입니다. 과습에 약해도 촉촉한 흙이 필요한 식물이 있어 함께 봅니다.
export function rootActions(info, need = 'mid') {
  if (info.soilless) return [
    ['화분', '화분과 흙이 필요 없어요. 철사나 나무에 걸어 두거나 받침 위에 올려 두세요.'],
    ['물', '잎 전체에 물을 뿌리거나 잠깐 담갔다가, 몇 시간 안에 마르도록 바람이 통하는 곳에 두세요.'],
    ['옮기기', '분갈이는 하지 않아도 돼요. 마른 뿌리는 잘라도 괜찮아요.']
  ]
  const aerialOnly = info.form === 'aerial'
  return [
    ['화분', info.pot ? info.pot : info.form === 'tap' && info.depth !== 'deep'
      ? '중심 뿌리가 곧게 내려갈 수 있도록 바닥이 납작한 접시형 화분은 피하고, 어느 정도 깊이가 있는 화분을 고르세요.'
      : aerialOnly ? '식물에 비해 작은 화분을 쓰고, 흙 대신 바크나 틈이 많은 흙을 쓰세요. 큰 화분은 속이 잘 마르지 않아요.'
        : potTips[info.depth]],
    ['물', info.wet === 'weak' ? waterTips.weak[need] : waterTips[info.wet]],
    ['분갈이', rootRepots[info.repot][1]]
  ]
}

// 화분 단면 그림(160×130)의 뿌리 부분. [태그, 속성] 목록이며 흙 표면은 y=50입니다.
export function rootShapes({ form, depth }) {
  const end = { shallow: 76, mid: 96, deep: 116 }[depth]
  const line = (d, width = 2) => ['path', { d, 'stroke-width': width, class: 'root-line' }]
  const blob = (d) => ['path', { d, class: 'root-body' }]
  // 얕을수록 옆으로, 깊을수록 아래로 퍼지는 잔뿌리
  const reach = { shallow: 40, mid: 32, deep: 22 }[depth]
  const spread = (top, bottom) => [-1, -.6, -.25, .25, .6, 1].map((side) => {
    const x = 80 + side * reach
    const y = bottom - Math.abs(side) * (bottom - top) * .35
    return line(`M${80 + side * 6} ${top} Q${80 + side * reach * .9} ${top + (y - top) * .35} ${x} ${y}`)
  })
  if (form === 'tap') {
    const side = [.25, .45, .65].flatMap((part) => {
      const y = 50 + (end - 50) * part
      const width = 22 * (1 - part * .6)
      return [line(`M80 ${y} q${-width * .6} 1 ${-width} 7`, 1.5), line(`M80 ${y} q${width * .6} 1 ${width} 7`, 1.5)]
    })
    return [...side, blob(`M74 50 L86 50 Q84 ${(50 + end) / 2} 80 ${end} Q76 ${(50 + end) / 2} 74 50 Z`)]
  }
  if (form === 'rhizome') {
    return [...[48, 60, 72, 88, 100, 112].map((x, index) => line(`M${x} 60 q${index % 2 ? 3 : -3} ${(end - 60) / 2} 0 ${end - 60 - (index % 3) * 4}`)),
      blob('M44 58 Q46 53 62 54 L100 54 Q116 53 117 59 Q115 65 100 64 L60 64 Q46 65 44 58 Z'),
      line('M112 56 q3 -8 1 -14', 3)]
  }
  if (form === 'bulb') return [...spread(74, Math.max(end, 90)), blob('M80 48 Q98 56 95 68 Q90 78 80 78 Q70 78 65 68 Q62 56 80 48 Z')]
  if (form === 'storage') {
    return [-22, -8, 8, 22].map((offset, index) => {
      const bottom = end - (index === 0 || index === 3 ? 8 : 0)
      const x = 80 + offset
      const mid = (50 + bottom) / 2
      return blob(`M80 50 Q${x - 7} ${mid - 6} ${x - 4} ${mid + 4} Q${x} ${bottom - 4} ${x + offset * .1} ${bottom} Q${x + 7} ${mid + 6} ${x + 5} ${mid - 2} Q${x + 2} 54 80 50 Z`)
    })
  }
  if (form === 'aerial') {
    return [...spread(50, end), line('M76 46 Q50 34 26 44 Q18 52 22 70', 3), line('M84 46 Q112 34 136 46 Q142 54 137 66', 3), line('M78 46 Q58 42 40 50 Q36 56 38 62', 3)]
  }
  if (form === 'climber') return [...spread(50, end), line('M80 32 q-12 2 -18 12', 2), line('M80 22 q12 2 20 14', 2), line('M80 38 q8 2 12 9', 2)]
  return spread(50, end)
}

// 어떤 식물에나 쓰는 뿌리 건강 확인법
export const rootHealth = {
  good: '하얗거나 연한 갈색이고, 만지면 단단해요. (고사리는 원래 검고, 난초는 은빛이나 초록빛이에요.)',
  bad: '갈색이나 검은색으로 변하고, 만지면 물컹하거나 껍질이 벗겨져요. 시큼하거나 썩은 냄새가 나기도 해요.',
  signs: [
    '흙은 젖어 있는데 잎이 처지거나 아래쪽 잎부터 노래져요. 물이 부족한 것이 아니라 뿌리가 상했을 수 있어요.',
    '물을 준 지 일주일이 넘었는데 화분이 여전히 무거워요.',
    '배수 구멍으로 뿌리가 나오거나 물이 흙에 스미지 않고 바로 빠져요. 화분이 좁다는 신호예요.'
  ],
  rescue: '화분에서 꺼내 물컹한 뿌리를 깨끗한 가위로 잘라 내고, 새 흙에 심은 뒤 밝은 그늘에서 쉬게 하세요. 비료는 새잎이 날 때까지 주지 마세요.'
}

export const rootWords = [
  ['직근성', '굵은 중심 뿌리 하나가 곧게 내려가는 성질이에요. 뿌리의 "모양"을 말해요.'],
  ['천근성', '뿌리가 얕게 옆으로 퍼지는 성질이에요. 뿌리의 "깊이"를 말해요.'],
  ['심근성', '천근성의 반대말로, 뿌리가 깊이 내려가는 성질이에요.'],
  ['과습', '물의 양보다 흙이 오래 젖어 있는 상태를 말해요. 흙 속 공기가 사라져 뿌리가 숨을 쉬지 못해요.']
]
export const rootWordsNote = '직근성과 천근성은 서로 반대말이 아니에요. 상추처럼 중심 뿌리가 있어도 길지 않은 식물도 있어요. 꺾꽂이로 키운 식물은 원래 직근성이라도 중심 뿌리 없이 잔뿌리만 나는 경우가 많아요.'
