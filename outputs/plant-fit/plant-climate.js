const seasonalNotes = {
  tropical: {
    spring: '새잎이 나오면 밝은 간접광으로 옮기고, 생장이 확인된 뒤 물과 비료를 조금씩 늘리세요. 늦서리 전에는 실외에 내놓지 마세요.',
    summer: '한낮 직사광과 과열을 피하고 흙의 마름을 자주 확인하세요. 배수구가 막히지 않았는지 살펴보세요.',
    autumn: '밤 기온이 내려가기 전에 실내로 들이세요. 낮은 광량에 맞춰 물과 비료를 줄입니다.',
    winter: '찬바람과 12°C 이하 노출을 피하는 보수적 기준입니다. 흙이 마르는 속도를 확인해 물주기를 늦추세요.'
  },
  succulent: {
    spring: '밝은 빛과 배수를 확인하세요. 겨울 휴면 뒤에는 물을 조금씩 늘리고, 갑자기 강한 햇빛에 내놓지 마세요.',
    summer: '흙이 충분히 마른 뒤 물을 주세요. 고온다습하고 통풍이 막힌 상태를 피하세요.',
    autumn: '기온이 낮아지면 물주기를 줄이고 실외 화분은 서리 전에 들이세요.',
    winter: '대부분 서리에 약하므로 5°C 아래로 내려가지 않게 보호하세요. 저온기에는 흙이 마른 뒤에도 물을 아껴 주세요.'
  },
  fern: {
    spring: '새잎이 자랄 때 흙이 완전히 마르지 않게 하고, 건조한 바람을 피하세요.',
    summer: '직사광·고온·마른 바람을 피하고 흙과 공중 습도를 확인하세요. 받침에 물이 계속 고이지 않게 합니다.',
    autumn: '난방이 시작되기 전 습도를 점검하고, 밤 기온이 낮아지면 실내로 이동하세요.',
    winter: '차갑고 마른 공기에 민감합니다. 실내에서 찬 창문과 난방기 바람을 피하고 흙의 촉촉함을 유지하세요.'
  },
  tropicalFlower: {
    spring: '밝은 간접광과 따뜻한 온도를 유지하세요. 생장이 시작되면 물과 비료를 서서히 늘립니다.',
    summer: '강한 직사광과 고온을 피하고, 꽃과 잎 상태를 보며 물을 조절하세요.',
    autumn: '밤 기온이 내려가기 전에 실내로 옮기고 생장 둔화에 맞춰 비료를 줄이세요.',
    winter: '냉해를 피하도록 12°C 이상을 보수적으로 유지하고, 빛이 부족하면 밝은 창가에 두세요.'
  },
  tropicalSensitive: {
    spring: '새순이 시작될 때 따뜻한 실내의 밝은 간접광에 두세요. 저온에 노출된 뒤에는 물을 과하게 주지 마세요.',
    summer: '밝은 간접광과 통풍을 제공하고 뜨거운 직사광을 피하세요. 흙과 잎 상태를 자주 살펴보세요.',
    autumn: '밤 기온이 내려가기 전에 실내로 이동하세요. 온실은 야간 온도가 15°C 이상인지 확인하세요.',
    winter: '농촌진흥청의 분류를 반영해 15°C 아래로 내려가지 않도록 관리하는 보수적 기준입니다.'
  },
  epiphyticCactus: {
    spring: '새 생장이 보이면 물을 서서히 늘리고 밝은 간접광에 두세요.',
    summer: '강한 한낮 직사광을 피하고 흙이 약간 마른 뒤 관수하세요. 통풍을 유지합니다.',
    autumn: '꽃눈 형성기에 밤의 서늘함과 긴 어둠이 필요할 수 있어 야간 조명과 고온을 피하세요.',
    winter: '꽃이 피는 동안 너무 춥거나 흙이 완전히 마르지 않게 관리하세요. 서리와 찬바람은 피합니다.'
  },
  coolFlower: {
    spring: '서늘하고 밝은 환경을 제공하고 꽃이 진 뒤 잎이 자연히 마르는지 확인하세요.',
    summer: '고온다습한 여름에 휴면하는 경우가 많습니다. 구근을 서늘하고 통풍되는 곳에서 쉬게 하세요.',
    autumn: '새잎이 나오면 다시 물을 시작하고 서늘한 빛에서 생육시키세요.',
    winter: '따뜻한 난방기 옆보다 서늘하고 밝은 곳에 두세요. 얼지 않도록 보호합니다.'
  },
  temperate: {
    spring: '새순이 나오면 분갈이·전정 필요 여부를 확인하고, 서리 위험이 지난 뒤 바깥 환경에 천천히 적응시키세요.',
    summer: '화분은 노지보다 빨리 마릅니다. 한낮 과열과 물 부족을 확인하세요.',
    autumn: '겨울눈과 월동 상태를 점검하세요. 화분 뿌리는 땅보다 추위에 약할 수 있어 바람을 막아 주세요.',
    winter: '내한성은 품종·화분 크기·지역에 따라 달라집니다. 강한 한파에는 화분을 보호된 곳으로 옮기세요.'
  },
  herbWarm: {
    spring: '서리 위험이 지난 뒤 햇빛이 드는 곳에 두세요. 어린 모종은 며칠간 바깥 환경에 적응시킵니다.',
    summer: '햇빛과 통풍을 제공하고 흙이 마르면 충분히 물을 주세요. 한낮 시듦은 흙 상태를 확인한 뒤 대응하세요.',
    autumn: '추위에 약한 허브는 기온이 내려가기 전에 실내로 들이세요. 수확과 전정은 품종별로 조절합니다.',
    winter: '따뜻한 원산 허브는 서리에 약합니다. 실내의 밝은 창가에서 과습을 피하고 관리하세요.'
  },
  herbCool: {
    spring: '선선한 온도와 햇빛을 제공하세요. 꽃대가 올라오면 잎 수확이 줄 수 있습니다.',
    summer: '더위에 약한 종류는 한낮 직사광을 줄이고 통풍을 확보하세요. 흙이 마르지 않게 확인합니다.',
    autumn: '선선한 기후를 활용해 파종·수확할 수 있습니다. 장마와 고온 뒤 병해를 살펴보세요.',
    winter: '종별 내한성이 다릅니다. 화분은 뿌리 동해를 줄이도록 보호된 곳에서 월동시키세요.'
  },
  vegWarm: {
    spring: '서리 위험이 끝난 뒤 정식하세요. 낮은 기온에 오래 노출되는 모종은 실내나 온실에서 보호합니다.',
    summer: '햇빛·통풍·토양 수분을 관리하고, 고온기에 열매가 잘 맺히지 않는지 살펴보세요.',
    autumn: '열매채소는 첫서리 전에 수확하거나 보호 공간으로 옮기세요. 생육이 둔해지면 비료를 줄입니다.',
    winter: '대부분 따뜻한 계절 작물은 서리에 약합니다. 노지 월동을 전제로 하지 말고 재배 종료 또는 보호재배를 선택하세요.'
  },
  vegCool: {
    spring: '선선한 온도에서 잘 자랍니다. 갑작스러운 고온과 물 부족을 피하세요.',
    summer: '고온에 약한 잎채소는 반그늘·차광을 고려하고, 흙 수분과 통풍을 확인하세요.',
    autumn: '주요 재배 시기입니다. 파종 시기와 품종별 생육 기간을 확인하세요.',
    winter: '내한성은 작물과 품종에 따라 다릅니다. 화분은 뿌리 동해에 취약하므로 한파 때 보온하세요.'
  },
  citrus: {
    spring: '새순과 꽃을 확인하고 배수 상태를 점검하세요. 서리 위험이 지난 뒤에만 바깥에 적응시킵니다.',
    summer: '햇빛을 충분히 주되 화분 과열과 물 부족을 살피세요. 열매가 달리면 수분 요구량이 커집니다.',
    autumn: '밤 기온이 내려가기 전에 실내 또는 보온 온실로 옮길 준비를 하세요.',
    winter: '감귤류 화분은 냉해에 민감합니다. 5°C 아래로 장시간 내려가지 않는 밝은 실내·온실을 권합니다.'
  },
  temperateFruit: {
    spring: '개화·수분·새순을 확인하고 서리 예보 때 꽃과 어린 열매를 보호하세요.',
    summer: '열매가 자라는 동안 물 부족을 피하고 병충해와 가지 무게를 점검하세요.',
    autumn: '수확 시기와 월동 준비를 확인하세요. 낙엽성 과수는 생장이 멈춘 뒤 관리합니다.',
    winter: '휴면하는 종류가 많지만 화분은 뿌리가 얼 수 있습니다. 강한 한파에는 바람막이와 화분 보온이 필요합니다.'
  },
  bulb: {
    spring: '잎과 꽃이 자라는 동안 빛과 수분을 제공하세요. 꽃이 진 뒤 잎이 자연히 마를 때까지 유지합니다.',
    summer: '휴면하는 구근은 종별 휴면기 물 관리에 맞추고, 고온다습한 곳에 오래 두지 마세요.',
    autumn: '구근별 심는 시기와 깊이를 확인하세요. 온난성 구근은 서리 전에 실내로 옮기세요.',
    winter: '내한성이 다른 구근을 같은 방식으로 월동시키지 마세요. 한파에 약한 종류는 얼지 않는 곳에 보관하세요.'
  }
}

const climateProfiles = {
  tropical: { label: '열대 관엽', minTemp: 12, cold: '냉해에 약함', soilDry: '보통', airDry: '보통~약함', humidityMin: 40, place: '최저 12°C 아래가 예상되면 실내로 이동. 온실은 야간 온도를 확인하세요.', watering: '겉흙 또는 종별 기준 깊이가 마른 것을 확인한 뒤 충분히 관수하고 받침 물을 비우세요.', seasons: seasonalNotes.tropical },
  tropicalSensitive: { label: '저온에 특히 민감한 열대 관엽', minTemp: 15, cold: '저온에 매우 약함', soilDry: '보통', airDry: '보통~약함', humidityMin: 40, place: '최저 15°C 아래가 예상되면 따뜻한 실내 또는 야간 온도 15°C 이상인 온실로 이동하세요.', watering: '겉흙이 마르는 정도와 생장 상태를 확인해 관수하고, 흙이 차가운 상태의 과습을 피하세요.', seasons: seasonalNotes.tropicalSensitive },
  epiphyticCactus: { label: '착생 선인장', minTemp: 10, cold: '서리와 찬바람에 약함', soilDry: '보통', airDry: '보통', humidityMin: 40, place: '10°C 아래의 찬바람과 서리를 피하는 실내로 옮기세요.', watering: '사막 선인장과 달리 생장·개화기에는 흙이 지나치게 마르지 않게 관리하세요.', seasons: seasonalNotes.epiphyticCactus },
  coolFlower: { label: '서늘한 계절 꽃식물', minTemp: 5, cold: '서리에 약하지만 서늘한 환경 선호', soilDry: '약함', airDry: '보통', humidityMin: 35, place: '서늘하고 밝은 공간을 권합니다. 5°C 아래 또는 서리 예보 시 보호하세요.', watering: '생장·개화기에는 흙이 마르지 않게 확인하되, 휴면기에는 물을 줄이세요.', seasons: seasonalNotes.coolFlower },
  succulent: { label: '다육·건조지 식물', minTemp: 5, cold: '서리에 약함', soilDry: '강함', airDry: '강함', humidityMin: 30, place: '서리 예보 또는 5°C 아래가 예상되면 밝고 서리 없는 실내로 이동하세요.', watering: '흙이 충분히 마른 뒤 관수하세요. 저온기에는 물을 더 줄이고 배수를 우선합니다.', seasons: seasonalNotes.succulent },
  fern: { label: '고사리·습윤 선호', minTemp: 10, cold: '냉해에 약함', soilDry: '약함', airDry: '약함', humidityMin: 50, place: '찬바람과 건조한 난방 바람을 피하는 실내 또는 습도가 관리되는 온실을 권합니다.', watering: '흙이 완전히 마르지 않게 확인하되, 뿌리가 물에 잠기지 않도록 배수하세요.', seasons: seasonalNotes.fern },
  tropicalFlower: { label: '열대 꽃식물', minTemp: 12, cold: '냉해에 약함', soilDry: '약함', airDry: '보통~약함', humidityMin: 45, place: '최저 12°C 아래가 예상되면 실내로 이동. 온실은 야간 온도와 환기를 확인하세요.', watering: '개화·생장 상태와 화분 흙을 확인해 관수하세요. 꽃과 잎에 물이 고이지 않게 합니다.', seasons: seasonalNotes.tropicalFlower },
  temperate: { label: '온대 관목·초화', minTemp: -5, cold: '종·품종별 차이 큼', soilDry: '보통', airDry: '보통', humidityMin: 35, place: '표시 온도는 화분 월동의 보수적 참고치입니다. 한파에는 보호된 곳이나 무가온 온실로 이동하세요.', watering: '생장기에는 흙 마름을 확인하고, 휴면기에는 과습하지 않게 관리하세요.', seasons: seasonalNotes.temperate },
  herbWarm: { label: '온난성 허브', minTemp: 5, cold: '서리·저온에 약함', soilDry: '보통~약함', airDry: '보통', humidityMin: 35, place: '5°C 아래 또는 서리 예보 시 실내·보온 온실로 옮기세요.', watering: '생장기에는 흙이 마르면 관수하되 계속 젖은 상태는 피하세요.', seasons: seasonalNotes.herbWarm },
  herbCool: { label: '서늘한 기후 허브', minTemp: 0, cold: '약한 추위를 견딜 수 있음', soilDry: '보통', airDry: '보통', humidityMin: 35, place: '강한 한파 때는 화분을 보호된 곳으로 이동하세요. 내한성은 품종별로 확인하세요.', watering: '생장기에는 흙 수분을 유지하고 배수를 확보하세요.', seasons: seasonalNotes.herbCool },
  vegWarm: { label: '따뜻한 계절 채소', minTemp: 10, cold: '서리에 매우 약함', soilDry: '약함', airDry: '보통', humidityMin: 35, place: '10°C 이하의 지속 노출이나 서리 예보 시 실내 또는 난방·보온 온실로 이동하세요.', watering: '열매채소는 흙이 마르지 않도록 일정한 수분을 유지하고 배수도 확보하세요.', seasons: seasonalNotes.vegWarm },
  vegCool: { label: '서늘한 계절 채소', minTemp: -2, cold: '작물·품종별 차이 큼', soilDry: '약함', airDry: '보통', humidityMin: 35, place: '가벼운 추위는 견디는 종류가 많지만 화분은 한파 전에 보온하거나 온실로 옮기세요.', watering: '잎채소는 생장기 토양 수분이 크게 흔들리지 않도록 하세요.', seasons: seasonalNotes.vegCool },
  citrus: { label: '감귤류 과수', minTemp: 5, cold: '냉해에 약함', soilDry: '보통', airDry: '보통', humidityMin: 35, place: '최저 5°C 아래가 예상되면 밝은 실내 또는 보온 온실로 이동하세요.', watering: '생장·열매 시기에는 흙 마름을 자주 확인하고, 겨울에는 과습을 피하세요.', seasons: seasonalNotes.citrus },
  temperateFruit: { label: '온대 과수', minTemp: -5, cold: '휴면기 내한성 있음, 화분 뿌리 보호 필요', soilDry: '보통', airDry: '보통', humidityMin: 35, place: '휴면기에도 화분 흙이 얼어붙는 한파에는 바람을 막고 뿌리 부분을 보온하세요.', watering: '열매가 자랄 때 수분을 확인하고 휴면기에는 과습을 피하세요.', seasons: seasonalNotes.temperateFruit },
  bulb: { label: '구근·괴경 식물', minTemp: 5, cold: '종별 차이 큼', soilDry: '보통', airDry: '보통', humidityMin: 35, place: '구근 종류와 휴면 여부를 먼저 확인하세요. 서리에 약한 구근은 5°C 아래가 되기 전에 실내로 옮기세요.', watering: '생장기와 휴면기의 관수 차이가 큽니다. 구근별 휴면기 관리 지침을 따르세요.', seasons: seasonalNotes.bulb }
}

// 추가 도감 100종. 계절 값은 종별 생리 유형에 따른 보수적 기본값이며 품종·재배 환경에 맞춰 수정할 수 있습니다.
const rows = [
  ['philodendron-heart', '하트필로덴드론', 'Philodendron hederaceum', '덩굴', '하트잎 필로덴드론', 'tropical'],
  ['alocasia-amazonica', '아마조니카', 'Alocasia × amazonica', '관엽', '아마존 알로카시아', 'tropicalSensitive'],
  ['alocasia-zebrina', '알로카시아 제브리나', 'Alocasia zebrina', '관엽', '제브리나', 'tropicalSensitive'],
  ['alocasia-macrorrhizos', '알로카시아 마크로리조스', 'Alocasia macrorrhizos', '관엽', '큰잎 알로카시아', 'tropical'],
  ['calathea-lancifolia', '칼라데아 란시폴리아', 'Goeppertia insignis', '관엽', '기도식물', 'fern'],
  ['calathea-makoyana', '칼라데아 마코야나', 'Goeppertia makoyana', '관엽', '공작초', 'fern'],
  ['maranta', '마란타', 'Maranta leuconeura', '관엽', '기도식물', 'fern'],
  ['stromanthe', '스트로만테 트리오스타', 'Stromanthe sanguinea', '관엽', '트리오스타', 'fern'],
  ['aglaonema', '아글라오네마', 'Aglaonema commutatum', '관엽', '중국 evergreen', 'tropical'],
  ['dieffenbachia', '디펜바키아', 'Dieffenbachia seguine', '관엽', '덤케인', 'tropical'],
  ['fatsia', '팔손이', 'Fatsia japonica', '나무·야자', '야쓰데', 'temperate'],
  ['rhapis', '관음죽', 'Rhapis excelsa', '나무·야자', '레이디팜', 'tropical'],
  ['dracaena-marginata', '드라세나 마지나타', 'Dracaena reflexa var. angustifolia', '나무·야자', '마지나타', 'tropical'],
  ['dracaena-reflexa', '송오브인디아', 'Dracaena reflexa', '나무·야자', '드라세나 레플렉사', 'tropical'],
  ['yucca', '유카', 'Yucca gigantea', '나무·야자', '유카 엘리펀티페스', 'succulent'],
  ['pachira', '파키라', 'Pachira aquatica', '나무·야자', '머니트리', 'tropical'],
  ['ficus-microcarpa', '인도고무나무 분재', 'Ficus microcarpa', '나무·야자', '벤자민고무나무 분재', 'tropical'],
  ['ficus-pumila', '푸밀라 고무나무', 'Ficus pumila', '덩굴', '클라이밍 피그', 'tropical'],
  ['ficus-altissima', '알티시마 고무나무', 'Ficus altissima', '나무·야자', '옐로젬', 'tropical'],
  ['pilea-peperomioides', '필레아 페페로미오이데스', 'Pilea peperomioides', '관엽', '중국돈나무', 'tropical'],
  ['begonia-maculata', '목베고니아', 'Begonia maculata', '꽃식물', '엔젤윙 베고니아', 'tropicalFlower'],
  ['begonia-rex', '렉스베고니아', 'Begonia rex-cultorum', '꽃식물', '잎베고니아', 'tropicalFlower'],
  ['begonia-semperflorens', '사철베고니아', 'Begonia semperflorens-cultorum', '꽃식물', '왁스베고니아', 'tropicalFlower'],
  ['cyclamen', '시클라멘', 'Cyclamen persicum', '꽃식물', '겨울 시클라멘', 'coolFlower'],
  ['phalaenopsis', '호접란', 'Phalaenopsis amabilis', '꽃식물', '팔레놉시스', 'tropicalFlower'],
  ['dendrobium', '덴드로비움', 'Dendrobium nobile', '꽃식물', '석곡', 'tropicalFlower'],
  ['cattleya', '카틀레야', 'Cattleya labiata', '꽃식물', '카틀레야 난', 'tropicalFlower'],
  ['oncidium', '온시디움', 'Oncidium sphacelatum', '꽃식물', '댄싱레이디 난', 'tropicalFlower'],
  ['schlumbergera', '게발선인장', 'Schlumbergera truncata', '꽃식물', '크리스마스 선인장', 'epiphyticCactus'],
  ['kalanchoe', '칼랑코에', 'Kalanchoe blossfeldiana', '꽃식물', '칼란디바', 'succulent'],
  ['pelargonium', '제라늄', 'Pelargonium × hortorum', '꽃식물', '페라고늄', 'temperate'],
  ['marigold', '메리골드', 'Tagetes erecta', '꽃식물', '천수국', 'temperate'],
  ['petunia', '페튜니아', 'Petunia × atkinsiana', '꽃식물', '사피니아 계열', 'temperate'],
  ['impatiens', '임파첸스', 'Impatiens walleriana', '꽃식물', '아프리카봉선화', 'tropicalFlower'],
  ['pansy', '팬지', 'Viola × wittrockiana', '꽃식물', '비올라', 'temperate'],
  ['chrysanthemum', '국화', 'Chrysanthemum × morifolium', '꽃식물', '분화국화', 'temperate'],
  ['hibiscus', '하와이무궁화', 'Hibiscus rosa-sinensis', '꽃식물', '히비스커스', 'tropicalFlower'],
  ['gardenia', '치자나무', 'Gardenia jasminoides', '나무·야자', '가드니아', 'tropicalFlower'],
  ['jasmine', '재스민', 'Jasminum polyanthum', '덩굴', '멀티플로럼 재스민', 'tropicalFlower'],
  ['citrus-lemon', '레몬나무', 'Citrus limon', '나무·야자', '레몬', 'citrus'],
  ['kumquat', '금귤나무', 'Citrus japonica', '나무·야자', '낑깡', 'citrus'],
  ['olive', '올리브나무', 'Olea europaea', '나무·야자', '올리브', 'temperate'],
  ['bay-laurel', '월계수', 'Laurus nobilis', '나무·야자', '베이로렐', 'temperate'],
  ['rosemary', '로즈마리', 'Salvia rosmarinus', '기타', '로즈메리', 'herbWarm'],
  ['basil', '바질', 'Ocimum basilicum', '기타', '스위트바질', 'herbWarm'],
  ['mint', '민트', 'Mentha spicata', '기타', '스피어민트', 'herbCool'],
  ['oregano', '오레가노', 'Origanum vulgare', '기타', '와일드마조람', 'herbWarm'],
  ['thyme', '타임', 'Thymus vulgaris', '기타', '백리향', 'herbWarm'],
  ['parsley', '파슬리', 'Petroselinum crispum', '기타', '이탈리안 파슬리', 'herbCool'],
  ['chives', '차이브', 'Allium schoenoprasum', '기타', '골파', 'herbCool'],
  ['cilantro', '고수', 'Coriandrum sativum', '기타', '향채', 'herbCool'],
  ['lettuce', '상추', 'Lactuca sativa', '기타', '잎상추', 'vegCool'],
  ['tomato', '방울토마토', 'Solanum lycopersicum var. cerasiforme', '기타', '체리토마토', 'vegWarm'],
  ['pepper', '고추', 'Capsicum annuum', '기타', '풋고추·청양고추', 'vegWarm'],
  ['strawberry', '딸기', 'Fragaria × ananassa', '꽃식물', '재배딸기', 'temperate'],
  ['blueberry', '블루베리', 'Vaccinium corymbosum', '나무·야자', '하이부시 블루베리', 'temperate'],
  ['fig', '무화과', 'Ficus carica', '나무·야자', '분재 무화과', 'temperateFruit'],
  ['grape', '포도', 'Vitis vinifera', '덩굴', '포도나무', 'temperateFruit'],
  ['pomegranate', '석류나무', 'Punica granatum', '나무·야자', '애기석류', 'temperateFruit'],
  ['apple', '사과나무', 'Malus domestica', '나무·야자', '왜성 사과', 'temperateFruit'],
  ['cucumber', '오이', 'Cucumis sativus', '기타', '백오이', 'vegWarm'],
  ['eggplant', '가지', 'Solanum melongena', '기타', '가지나무', 'vegWarm'],
  ['radish', '무', 'Raphanus sativus', '기타', '열무·총각무', 'vegCool'],
  ['spinach', '시금치', 'Spinacia oleracea', '기타', '월동 시금치', 'vegCool'],
  ['kale', '케일', 'Brassica oleracea var. sabellica', '기타', '잎케일', 'vegCool'],
  ['bok-choy', '청경채', 'Brassica rapa subsp. chinensis', '기타', '박초이', 'vegCool'],
  ['arugula', '루꼴라', 'Eruca vesicaria', '기타', '로켓샐러드', 'vegCool'],
  ['scallion', '대파', 'Allium fistulosum', '기타', '쪽파와 구분되는 대파', 'vegCool'],
  ['garlic', '마늘', 'Allium sativum', '기타', '화분 마늘', 'vegCool'],
  ['potato', '감자', 'Solanum tuberosum', '기타', '화분 감자', 'vegCool'],
  ['sweet-potato', '고구마', 'Ipomoea batatas', '덩굴', '고구마 잎 관상·수확', 'vegWarm'],
  ['pea', '완두', 'Pisum sativum', '기타', '스냅완두', 'vegCool'],
  ['bean', '강낭콩', 'Phaseolus vulgaris', '덩굴', '덩굴강낭콩', 'vegWarm'],
  ['cabbage', '양배추', 'Brassica oleracea var. capitata', '기타', '결구 양배추', 'vegCool'],
  ['broccoli', '브로콜리', 'Brassica oleracea var. italica', '기타', '녹색꽃양배추', 'vegCool'],
  ['carrot', '당근', 'Daucus carota subsp. sativus', '기타', '화분 당근', 'vegCool'],
  ['perilla', '깻잎', 'Perilla frutescens', '기타', '들깨 잎', 'vegWarm'],
  ['zucchini', '애호박', 'Cucurbita pepo', '덩굴', '주키니', 'vegWarm'],
  ['okra', '오크라', 'Abelmoschus esculentus', '꽃식물', '레이디핑거', 'vegWarm'],
  ['lantana', '란타나', 'Lantana camara', '꽃식물', '칠변화', 'tropicalFlower'],
  ['rose', '장미', 'Rosa × hybrida', '꽃식물', '미니장미 포함', 'temperate'],
  ['lavender', '라벤더', 'Lavandula angustifolia', '꽃식물', '잉글리시 라벤더', 'temperate'],
  ['hydrangea', '수국', 'Hydrangea macrophylla', '꽃식물', '큰잎수국', 'temperate'],
  ['camellia', '동백나무', 'Camellia japonica', '나무·야자', '애기동백과 구분 필요', 'temperate'],
  ['azalea', '철쭉', 'Rhododendron schlippenbachii', '꽃식물', '산철쭉류 포함', 'temperate'],
  ['mandevilla', '만데빌라', 'Mandevilla sanderi', '덩굴', '디플라데니아', 'tropicalFlower'],
  ['bougainvillea', '부겐빌레아', 'Bougainvillea glabra', '덩굴', '부겐빌리아', 'tropicalFlower'],
  ['bird-of-paradise', '극락조화', 'Strelitzia reginae', '꽃식물', '버드오브파라다이스', 'tropical'],
  ['amaryllis', '아마릴리스', 'Hippeastrum × hybridum', '꽃식물', '히페아스트럼', 'bulb'],
  ['calla', '칼라', 'Zantedeschia aethiopica', '꽃식물', '칼라릴리', 'bulb'],
  ['tulip', '튤립', 'Tulipa gesneriana', '꽃식물', '화분 튤립', 'bulb'],
  ['narcissus', '수선화', 'Narcissus pseudonarcissus', '꽃식물', '나르키수스', 'bulb'],
  ['hyacinth', '히아신스', 'Hyacinthus orientalis', '꽃식물', '향기구근', 'bulb'],
  ['poinsettia', '포인세티아', 'Euphorbia pulcherrima', '꽃식물', '크리스마스꽃', 'tropicalFlower'],
  ['spurge-milli', '꽃기린', 'Euphorbia milii', '다육·선인장', '가시왕관', 'succulent'],
  ['aloe-vera', '알로에베라', 'Aloe vera', '다육·선인장', '알로에', 'succulent'],
  ['echeveria', '에케베리아', 'Echeveria elegans', '다육·선인장', '월금', 'succulent'],
  ['sedum', '세덤', 'Sedum japonicum', '다육·선인장', '돌나물 다육', 'succulent'],
  ['haworthia', '하월시아', 'Haworthiopsis attenuata', '다육·선인장', '십이지권', 'succulent'],
  ['portulaca', '채송화', 'Portulaca grandiflora', '꽃식물', '모스 로즈', 'succulent']
]

if (rows.length !== 100) throw new Error(`추가 식물 수가 100종이 아닙니다: ${rows.length}`)

const source = ['농촌진흥청 농사로 실내식물 자료', 'https://www.nongsaro.go.kr/portal/ps/psz/psza/contentMain.ps?menuId=PS00376']
export const extraPlants = rows.map(([id, name, scientific, group, aliases, climateClass]) => ({
  id: `extra-${id}`, name, scientific, group, aliases, climateClass, source
}))

export function climateFor(plant) {
  const text = `${plant.climateClass ?? ''} ${plant.group ?? ''} ${plant.scientific ?? ''} ${plant.name ?? ''}`.toLowerCase()
  let key = plant.climateClass
  if (!key) {
    if (/alocasia|아글라오네마|aglaonema|dieffenbachia|디펜바키아/.test(text)) key = 'tropicalSensitive'
    else if (/schlumbergera|게발선인장|크리스마스 선인장/.test(text)) key = 'epiphyticCactus'
    else if (/cyclamen persicum|시클라멘/.test(text)) key = 'coolFlower'
    else if (/hedera|아이비|fatsia|팔손이|엽란/.test(text)) key = 'temperate'
    else if (/fern|고사리|ad[iy]antum|nephrolepis/.test(text)) key = 'fern'
    else if (/succulent|cactus|cactaceae|다육|선인장|aloe|haworth|echeveria|sedum|kalanchoe|sansevieria|zamioculcas/.test(text)) key = 'succulent'
    else if (/vegetable|채소|lettuce|tomato|pepper|cucumber|eggplant|spinach|kale|bok.choy|arugula|scallion|garlic|potato|pea|bean|cabbage|broccoli|carrot|perilla|zucchini|okra/.test(text)) key = /cool|상추|무|시금치|케일|청경채|루꼴라|대파|마늘|감자|완두|양배추|브로콜리|당근/.test(text) ? 'vegCool' : 'vegWarm'
    else if (/herb|허브|rosemary|basil|mint|oregano|thyme|parsley|chives|coriander|cilantro|고수|차이브/.test(text)) key = /mint|parsley|chives|coriander|cilantro|고수|차이브/.test(text) ? 'herbCool' : 'herbWarm'
    else if (/citrus|감귤|레몬|금귤/.test(text)) key = 'citrus'
    else if (/fruit|과수|무화과|포도|석류|사과|딸기|블루베리/.test(text)) key = 'temperateFruit'
    else if (/flower|꽃식물|orchid|난$|베고니아|시클라멘|장미|수국|튤립|수선화|히아신스|포인세티아|봉선화|히비스커스/.test(text)) key = 'tropicalFlower'
    else if (/temperate|초화|철쭉|동백|팔손이|라벤더|국화|팬지|제라늄|올리브|월계수/.test(text)) key = 'temperate'
    else key = 'tropical'
  }
  return { ...(climateProfiles[key] ?? climateProfiles.tropical), key }
}

export function climateSource() {
  return [
    ['농촌진흥청 · 겨울철 실내식물 관리', 'https://www.rda.go.kr/middlePopOpenPopNongsaroDBView.do?no=1613'],
    ['농사로 · 실내식물 물관리', 'https://www.nongsaro.go.kr/portal/ps/psz/psza/contentMain.ps?menuId=PS04108'],
    ['농사로 · 실내정원용 식물 자료', 'https://www.nongsaro.go.kr/portal/ps/psz/psza/contentMain.ps?menuId=PS00376']
  ]
}
