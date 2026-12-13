// 초보자용 안내: 난이도·핵심 팁·반려동물 독성, 물주기 판단, 증상 진단, 첫 30일 가이드, 환경별 추천.
// 독성 표시는 ASPCA 독성·비독성 식물 목록을 기준으로 한 참고값이며, 목록에서 확인하지 못한 식물은 '확인된 자료 없음'으로 둡니다.
import { climateFor } from './plant-climate.js'

export const toxicitySource = ['ASPCA 반려동물 독성 식물 목록', 'https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants']
export const difficultyLabels = { 1: '쉬움', 2: '보통', 3: '어려움' }

// [학명 정규식, 이름 정규식, 난이도 1~3, 물 요구(low·mid·high), 개·고양이 독성(true·false·null), 핵심 팁]
const curated = [
  // 같은 속이라도 관리가 다른 품종은 위에 둡니다.
  [/^Monstera deliciosa 'Albo/i, /몬스테라 알보/, 2, 'mid', true, '흰 무늬 부분은 광합성을 못 해 빛이 더 필요해요. 밝은 간접광에 두고, 흰 부분이 타지 않게 강한 직사광은 피하세요.'],
  [/^Philodendron (gloriosum|melanochrysum)/i, /글로리오섬|멜라노크리섬/, 3, 'mid', true, '따뜻하고 습한 공기(60% 이상)를 좋아해요. 새잎이 펼쳐질 때 건조하면 잎이 찢어지거나 굳어요.'],
  [/^Philodendron erubescens 'Pink/i, /핑크프린세스/, 2, 'mid', true, '분홍 무늬는 밝은 간접광에서 유지돼요. 전부 분홍인 잎은 오래가지 못하니 초록이 섞인 잎을 남겨 두세요.'],
  [/^Alocasia odora/i, /알로카시아 오도라/, 2, 'mid', true, '알로카시아 중 튼튼한 편이지만 크게 자라요. 겉흙이 마르면 주고 겨울에는 15°C 이상에 두세요.'],
  [/^Anthurium clarinervium/i, /클라리네비움/, 3, 'mid', true, '벨벳 잎은 건조한 공기에 상하기 쉬워요. 습도를 높이고 굵은 바크를 섞은 흙에 심으세요.'],
  [/^Streptocarpus × hybridus/i, /스트렙토카르푸스/, 2, 'mid', false, '아프리칸 바이올렛과 같은 집안이에요. 흙이 살짝 마른 뒤 주고 잎에 물이 닿지 않게 하세요.'],
  [/^Sedum morganianum/i, /청옥|당나귀꼬리/, 2, 'low', false, '잎이 잘 떨어지니 자리를 자주 옮기지 마세요. 떨어진 잎은 흙 위에 올려 두면 새로 자라요.'],
  [/^Monstera/i, /몬스테라/, 1, 'mid', true, '밝은 간접광에 두고 겉흙 2cm가 마르면 흠뻑 주세요. 새잎이 갈라지지 않으면 빛이 부족하다는 신호예요.'],
  [/^Epipremnum/i, /스킨답서스/, 1, 'mid', true, '잎이 살짝 처지면 물이 필요하다는 신호예요. 처질 때 주면 과습 실패가 적어요.'],
  [/^(Dracaena|Sansevieria) (trifasciata|stuckyi|angolensis)|^Sansevieria/i, /산세베리아|스투키/, 1, 'low', true, '물을 자주 주는 것이 가장 큰 실패 원인이에요. 흙이 바닥까지 마른 뒤 주고, 겨울에는 한 달에 한 번 정도로 줄이세요.'],
  [/^Zamioculcas/i, /금전수/, 1, 'low', true, '흙 속 굵은 뿌리에 물을 저장해요. 흙이 완전히 마른 뒤 주면 과습만 피해도 잘 자라요.'],
  [/^Spathiphyllum/i, /스파티필/, 1, 'high', true, '물이 부족하면 잎이 축 처져서 알려 줘요. 처지기 시작할 때 흠뻑 주면 몇 시간 안에 회복해요.'],
  [/^Nephrolepis/i, /보스[턴톤]고사리/, 2, 'high', false, '흙이 바싹 마르면 잎이 금방 떨어져요. 흙을 촉촉하게 유지하고 난방기 바람을 피하세요.'],
  [/^Chamaedorea/i, /테이블야자/, 1, 'mid', false, '빛이 적은 실내에도 강한 편이에요. 잎 끝이 갈색으로 마르면 공기 건조나 물 부족을 점검하세요.'],
  [/^Chlorophytum/i, /접란/, 1, 'mid', false, '튼튼해서 첫 식물로 좋아요. 굵은 뿌리에 물을 저장하니 겉흙이 마른 뒤 주세요.'],
  [/^Peperomia/i, /페페로미아/, 1, 'low', false, '도톰한 잎에 물을 저장해요. 흙이 대부분 마른 뒤 주고 과습을 조심하세요.'],
  [/^Hedera/i, /^아이비/, 2, 'mid', true, '덥고 건조한 곳에서 응애가 잘 생겨요. 잎 뒷면을 자주 살피고 통풍되는 곳에 두세요.'],
  [/^Fittonia/i, /피토니아/, 2, 'high', false, '물이 부족하면 갑자기 쓰러지지만 물을 주면 금방 일어나요. 흙을 촉촉하게 유지하세요.'],
  [/^(Streptocarpus ionanthus|Saintpaulia)/i, /아프리칸 바이올렛/, 2, 'mid', false, '잎에 물이 닿으면 얼룩이 생겨요. 받침에 물을 부어 아래에서 빨아들이게 하면 편해요.'],
  [/^Phalaenopsis/i, /호접란|팔레놉시스/, 2, 'low', false, '뿌리가 은빛으로 바뀌면 물 줄 때예요. 바크가 마른 뒤 주고 화분 안에 물이 고이지 않게 하세요.'],
  [/^Hoya/i, /호야/, 1, 'low', false, '잎이 두꺼워 건조에 강해요. 밝은 곳에 둬야 꽃이 피고, 꽃이 진 꽃대는 자르지 마세요.'],
  [/^Kalanchoe/i, /칼랑코에/, 1, 'low', true, '다육식물이라 햇빛이 많이 필요해요. 흙이 마른 뒤 물을 주세요.'],
  [/^Dracaena/i, /개운죽|금천죽|행운목|드라세나|황금죽|송오브/, 1, 'mid', true, '빛이 적은 곳도 견디지만 흙이 계속 젖어 있으면 줄기가 물러져요. 겉흙이 마른 뒤 주세요.'],
  [/^Syngonium/i, /싱고니움/, 1, 'mid', true, '빛이 부족하면 줄기가 길게 늘어져요. 밝은 간접광에서 겉흙이 마르면 주세요.'],
  [/^Aglaonema/i, /아글라오네마/, 1, 'mid', true, '빛이 적은 곳에 강하지만 추위에 약해요. 겨울에는 15°C 이상인 곳에 두세요.'],
  [/^Philodendron/i, /필로덴드론/, 1, 'mid', true, '튼튼한 편이에요. 겉흙이 마르면 주고, 덩굴은 지지대를 세워 주면 잎이 커져요.'],
  [/^Dieffenbachia/i, /디펜바키아/, 2, 'mid', true, '줄기 즙이 피부와 입을 자극해요. 만진 뒤 손을 씻고 찬바람을 피하세요.'],
  [/^(Goeppertia|Calathea)/i, /칼라데아/, 3, 'high', false, '건조한 공기와 차가운 물에 예민해요. 주변 습도를 높이고 실온에 둔 물을 주세요.'],
  [/^Maranta/i, /마란타/, 2, 'high', false, '밤에 잎을 세우는 식물이에요. 흙을 촉촉하게 유지하고 강한 햇빛은 피하세요.'],
  [/^Stromanthe/i, /스트로만테/, 3, 'high', false, '건조한 공기에 예민해요. 습도를 높이고 흙이 바싹 마르지 않게 하세요.'],
  [/^Adiantum/i, /아디안텀/, 3, 'high', false, '흙이 한 번만 바싹 말라도 잎이 오그라들어요. 늘 촉촉하게 유지하세요.'],
  [/^Aspidistra/i, /엽란/, 1, 'mid', false, '빛이 적고 서늘한 곳에서도 잘 견디는 튼튼한 식물이에요. 과습만 피하세요.'],
  [/^Cyclamen/i, /시클라멘/, 2, 'mid', true, '서늘한 곳(10~18°C)을 좋아해요. 알뿌리 위에 물이 닿지 않게 화분 가장자리로 주세요.'],
  [/^Anthurium/i, /안수리움/, 2, 'mid', true, '밝은 간접광에서 꽃이 오래가요. 겉흙이 마르면 주고 공기가 너무 건조하지 않게 하세요.'],
  [/^Alocasia/i, /알로카시아|아마조니카/, 3, 'mid', true, '추위와 과습에 예민해요. 15°C 이상을 유지하고 겉흙이 마른 뒤 주세요.'],
  [/^Codiaeum/i, /크로톤/, 3, 'mid', true, '자리를 옮기면 잎을 떨어뜨리기 쉬워요. 밝은 곳에 정해 두고 자주 옮기지 마세요.'],
  [/^Ceropegia/i, /러브체인/, 1, 'low', false, '잎에 물을 저장해요. 흙이 마른 뒤 주고 밝은 곳에 두면 잎 무늬가 선명해요.'],
  [/^Pilea/i, /필레아/, 1, 'mid', false, '빛 쪽으로 기울어 자라요. 일주일에 한 번 화분을 돌려 주세요.'],
  [/^Platycerium/i, /박쥐란/, 2, 'mid', false, '흙 대신 수태에 붙어 자라요. 수태가 마르면 물에 담갔다 빼 주세요.'],
  [/^Tillandsia/i, /틸란드시아/, 2, 'low', false, '흙 없이 자라요. 일주일에 1~2번 물에 담갔다 빼고 통풍되는 곳에서 잘 말려 주세요.'],
  [/^Asplenium/i, /아스플레니움/, 2, 'high', false, '잎 가운데 움푹한 곳에 물을 붓지 말고 흙에 주세요.'],
  [/^Hypoestes/i, /히포에스테스/, 2, 'high', false, '물이 부족하면 금방 처져요. 밝은 간접광에 두면 잎 무늬가 선명해요.'],
  [/^Pelargonium/i, /제라[늄니]|구문초/, 2, 'low', true, '햇빛을 많이 받아야 꽃이 피어요. 흙이 마른 뒤 주고 과습을 피하세요.'],
  [/^Euphorbia pulcherrima/i, /포인세티아/, 3, 'mid', true, '찬바람과 과습에 약해요. 15°C 이상 따뜻하고 밝은 곳에 두세요.'],
  [/^Euphorbia milii/i, /꽃기린/, 1, 'low', true, '햇빛을 좋아하고 건조에 강해요. 줄기 즙이 피부를 자극하니 장갑을 끼고 다루세요.'],
  [/^Hippeastrum/i, /아마릴리스/, 2, 'mid', true, '꽃이 진 뒤에도 잎을 키워야 다음 해에 꽃이 피어요.'],
  [/^Oxalis/i, /옥살리스|사랑초/, 2, 'mid', true, '더위에 잎이 시들며 쉬기도 해요. 그때는 물을 줄이고 기다리세요.'],
  [/^Adenium/i, /아데니움/, 2, 'low', true, '햇빛을 아주 좋아해요. 겨울에는 물을 크게 줄이세요.'],
  [/^Cissus/i, /시서스/, 1, 'mid', false, '덩굴이 잘 자라는 튼튼한 식물이에요. 겉흙이 마르면 주세요.'],
  [/^Tradescantia/i, /달개비/, 1, 'mid', true, '잘 자라고 꺾꽂이로 쉽게 늘어나요. 줄기 즙이 피부를 자극할 수 있어요.'],
  [/^Asparagus/i, /아스파라거스/, 2, 'mid', true, '잎이 누렇게 떨어지면 빛 부족이나 건조를 점검하세요.'],
  [/^Caladium/i, /칼라디움/, 3, 'high', true, '추위에 약하고 가을에 잎이 지며 쉬어요. 잎이 질 때 물을 줄이세요.'],
  [/^(Guzmania|Neoregelia|Aechmea|Vriesea)/i, /구즈마니아|네오레겔리아|에크메아|브리세아/, 2, 'low', false, '잎 가운데 컵에 물을 조금 채우고 자주 갈아 주세요. 흙은 촉촉하게만 유지하세요.'],
  [/^(Cymbidium|Oncidium|Dendrobium|Cattleya|Paphiopedilum)/i, /심비디움|온시디움|덴파레|덴드로비움|카틀레야|파피오페딜럼/, 2, 'low', false, '뿌리가 숨을 쉬어야 해요. 바크나 수태가 마른 뒤 물을 주세요.'],
  [/^Begonia/i, /베고니아/, 2, 'mid', true, '잎에 물이 닿으면 얼룩이 생기기 쉬워요. 흙에만 주고 통풍을 확보하세요.'],
  [/^Clivia/i, /군자란/, 2, 'low', true, '뿌리가 굵어 과습에 약해요. 겨울에 서늘하게 쉬게 하면 꽃이 잘 피어요.'],
  [/^Beaucarnea/i, /덕구리난/, 1, 'low', false, '불룩한 밑동에 물을 저장해요. 흙이 완전히 마른 뒤 주세요.'],
  [/^(Senecio|Curio) rowleyanus/i, /녹영/, 2, 'low', true, '구슬 잎이 쭈글해지면 물 줄 때예요. 과습하면 밑동이 물러져요.'],
  [/^(Senecio|Curio) radicans/i, /세네시오 라디칸스/, 2, 'low', true, '잎이 쭈글해지면 물 줄 때예요. 밝은 곳에 두세요.'],
  [/^Soleirolia/i, /솔레이롤리아/, 2, 'high', false, '흙이 마르면 금방 시들어요. 흙을 촉촉하게 유지하세요.'],
  [/^Aphelandra/i, /아펠란드라/, 3, 'high', false, '흙이 마르면 잎이 처지고 떨어져요. 따뜻하고 습한 곳에서 흙을 촉촉하게 유지하세요.'],
  [/^Ficus elastica/i, /인도고무나무/, 1, 'mid', true, '자리를 자주 옮기면 잎을 떨어뜨려요. 밝은 곳에 정해 두고 겉흙이 마르면 주세요.'],
  [/^Ficus/i, /고무나무/, 2, 'mid', true, '환경이 바뀌면 잎을 떨어뜨리기 쉬워요. 밝은 곳에 정해 두고 자주 옮기지 마세요.'],
  [/^(Chrysalidocarpus|Dypsis) lutescens/i, /아레카야자/, 2, 'mid', false, '밝은 간접광과 촉촉한 흙을 좋아해요. 잎 끝 마름은 공기 건조 신호예요.'],
  [/^(Heptapleurum|Schefflera)/i, /홍콩야자|쉐플레라/, 1, 'mid', true, '튼튼하지만 빛이 부족하면 줄기가 길어져요. 밝은 곳에 두세요.'],
  [/^Rhapis/i, /관음죽/, 1, 'mid', false, '빛이 적은 곳에도 강한 편이에요. 겉흙이 마른 뒤 주세요.'],
  [/^Yucca/i, /유카/, 1, 'low', true, '햇빛을 좋아하고 건조에 강해요. 흙이 마른 뒤 주세요.'],
  [/^Pachira/i, /파키라/, 1, 'mid', false, '과습하면 밑동이 물러져요. 겉흙이 충분히 마른 뒤 주세요.'],
  [/^Schlumbergera/i, /게발선인장/, 1, 'mid', false, '사막 선인장과 달리 흙이 너무 마르지 않게 해요. 꽃봉오리가 생기면 자리를 옮기지 마세요.'],
  [/^Aloe/i, /알로에/, 1, 'low', true, '햇빛을 좋아하고 흙이 완전히 마른 뒤 물을 주세요.'],
  [/^Echeveria/i, /에케베리아/, 1, 'low', false, '햇빛이 부족하면 웃자라요. 흙이 완전히 마른 뒤 주고 잎 사이에 물이 고이지 않게 하세요.'],
  [/^Haworthi/i, /하월시아/, 1, 'low', false, '강한 직사광보다 밝은 간접광을 좋아해요. 흙이 완전히 마른 뒤 주세요.'],
  [/^Strelitzia/i, /극락조화/, 2, 'mid', true, '햇빛이 충분해야 잘 자라요. 겉흙이 마르면 흠뻑 주세요.'],
  [/^Hibiscus/i, /무궁화|히비스커스/, 2, 'high', false, '햇빛을 많이 받아야 꽃이 피어요. 꽃 피는 시기에는 흙이 마르지 않게 하세요.'],
  [/^Gardenia/i, /치자/, 3, 'high', true, '환경 변화에 예민해 꽃봉오리가 잘 떨어져요. 밝고 일정한 환경을 유지하세요.'],
  [/^Citrus/i, /레몬|금귤/, 2, 'mid', true, '햇빛이 가장 중요해요. 가장 밝은 창가에 두세요.'],
  [/^Ocimum/i, /바질/, 2, 'high', false, '햇빛과 물을 많이 필요로 해요. 꽃대가 올라오면 잘라 주세요.'],
  [/^(Salvia rosmarinus|Rosmarinus)/i, /로즈마리/, 3, 'low', false, '실내에서는 빛과 통풍이 부족하기 쉬워요. 가장 밝고 바람이 통하는 곳에 두세요.'],
  [/^Scindapsus/i, /실버 스킨답서스|사틴 포토스/, 1, 'mid', true, '잎이 안쪽으로 말리면 물이 필요하다는 신호예요. 은빛 무늬는 밝을수록 선명해요.'],
  [/^Rhaphidophora/i, /미니 몬스테라/, 1, 'mid', true, '몬스테라보다 빨리 자라는 덩굴이에요. 지지대를 세워 주면 잎이 커지고 갈라짐이 많아져요.'],
  [/^Ctenanthe/i, /크테난테/, 2, 'high', false, '칼라데아보다 튼튼한 편이에요. 흙을 촉촉하게 유지하고 강한 햇빛은 피하세요.'],
  [/^Phlebodium/i, /블루스타펀/, 1, 'mid', false, '고사리 중 건조에 강한 편이라 첫 고사리로 좋아요. 겉흙이 마르면 주세요.'],
  [/^Davallia/i, /토끼발고사리/, 2, 'high', false, '털 난 뿌리줄기가 화분 밖으로 기어 나와요. 흙에 묻지 말고 그대로 두세요.'],
  [/^Microsorum/i, /크로커다일펀/, 2, 'high', null, '울퉁불퉁한 잎은 습한 공기에서 잘 자라요. 흙을 촉촉하게 두고 직사광은 피하세요.'],
  [/^Lemmaphyllum/i, /콩짜개덩굴/, 2, 'high', null, '우리나라 자생 고사리라 추위에 강해요. 돌이나 나무에 붙여 키우고 자주 분무하세요.'],
  [/^Olea/i, /올리브/, 2, 'mid', false, '햇빛이 가장 중요해요. 가장 밝은 창가나 베란다에 두고, 겨울에는 서늘하게(5~10°C) 지내게 하세요.'],
  [/^Eucalyptus/i, /유칼립투스/, 3, 'mid', true, '햇빛과 통풍이 부족하면 잎이 말라 떨어져요. 흙이 바싹 마르면 회복이 어려우니 겉흙이 마르면 바로 주세요.'],
  [/^Radermachera/i, /녹보수/, 2, 'mid', false, '빛이 부족하거나 자리를 옮기면 잎을 떨어뜨려요. 밝은 곳에 두고 겉흙이 마르면 주세요.'],
  [/^Sophora/i, /소포라/, 3, 'mid', null, '물이 부족해도, 많아도 잎을 떨어뜨리는 예민한 식물이에요. 통풍이 잘되는 밝은 곳에서 겉흙이 마르면 바로 주세요.'],
  [/^Crassula/i, /염좌|크라슐라/, 1, 'low', true, '햇빛을 많이 받으면 잎 가장자리가 붉게 물들어요. 흙이 완전히 마른 뒤 주세요.'],
  [/^Lithops/i, /리톱스/, 3, 'low', null, '물을 가장 조심해야 하는 다육이에요. 여름과 탈피 중에는 물을 끊고, 잎이 쭈글해질 때만 조금 주세요.'],
  [/^Rhipsalis/i, /립살리스/, 1, 'mid', false, '나무에 붙어 사는 선인장이라 직사광보다 밝은 간접광을 좋아해요. 걸이 화분에 잘 어울려요.'],
  [/^(Epiphyllum|Disocactus)/i, /피쉬본 선인장/, 1, 'mid', false, '나무에 붙어 사는 선인장이에요. 사막 선인장보다 물을 조금 더 자주 주고 밝은 간접광에 두세요.'],
  [/^Opuntia/i, /토끼귀선인장|백도선/, 2, 'low', null, '가시처럼 보이는 잔털이 피부에 박히면 잘 안 빠져요. 집게와 장갑으로 다루세요.'],
  [/^Echinocactus/i, /금호/, 1, 'low', null, '햇빛이 충분해야 둥글게 자라요. 겨울에는 물을 거의 주지 마세요.'],
  [/^Aeonium/i, /흑법사|에오니움/, 2, 'low', null, '서늘한 계절에 자라고 한여름에 쉬어요. 여름에는 물을 줄이고 바람 통하는 반그늘에 두세요.'],
  [/^Dischidia/i, /디시디아/, 2, 'low', null, '흙 대신 수태나 바크에 심어요. 재료가 마른 뒤 물에 잠깐 담갔다 빼 주세요.'],
  [/^Lavandula/i, /라벤더/, 3, 'low', true, '실내에서는 빛과 통풍이 부족해 어려워요. 가장 밝고 바람이 잘 드는 창가나 베란다에 두세요.'],
  [/^Gerbera/i, /거베라/, 2, 'mid', false, '햇빛을 충분히 받아야 꽃이 계속 피어요. 잎 가운데(생장점)에 물이 고이지 않게 흙에만 주세요.'],
  [/^Rhododendron/i, /아잘레아|서양철쭉/, 2, 'high', true, '꽃이 피는 동안 흙이 마르면 꽃이 금방 시들어요. 서늘하고 밝은 곳에서 흙을 촉촉하게 유지하세요.'],
  [/^Mentha/i, /민트/, 1, 'high', true, '잘 자라지만 물이 부족하면 금방 시들어요. 흙을 촉촉하게 유지하세요.']
]

function curatedFor(plant) {
  const scientific = plant.scientific?.trim() ?? ''
  const name = plant.name ?? ''
  return curated.find(([science]) => scientific && science.test(scientific))
    ?? curated.find(([, names]) => names.test(name) || (plant.aliases && names.test(plant.aliases)))
}

function seasonIndex(date) {
  const month = Number(String(date ?? '').slice(5, 7))
  return month ? (Math.floor((month % 12) / 3) + 3) % 4 : 0
}

// 현재 계절 기준 물 요구: 농사로 계절별 기준 > 큐레이션 > 기후 유형
export function waterNeed(plant, profile, date) {
  const text = profile?.water?.[seasonIndex(date)] ?? ''
  if (/촉촉|축축/.test(text)) return 'high'
  if (/대부분/.test(text)) return 'low'
  if (/겉흙/.test(text)) return 'mid'
  const match = curatedFor(plant)
  if (match) return match[3]
  const key = climateFor(plant).key
  return key === 'succulent' ? 'low' : key === 'fern' ? 'high' : 'mid'
}

function derivedDifficulty(plant, profile) {
  const key = climateFor(plant).key
  let score = 0
  if (profile?.humidity === '70% 이상') score += 2
  if (profile?.light && profile.light.startsWith('높은 광도')) score += 1
  if (key === 'tropicalSensitive') score += 2
  if (['fern', 'tropicalFlower', 'vegWarm', 'citrus'].includes(key)) score += 1
  if (key === 'succulent') score -= 1
  return score <= 0 ? 1 : score <= 2 ? 2 : 3
}

const fallbackTips = {
  low: '물이 부족한 것보다 과습이 더 위험해요. 흙이 대부분 마른 것을 확인한 뒤 흠뻑 주세요.',
  mid: '날짜보다 흙을 먼저 보세요. 겉흙 2cm가 말랐을 때 화분 아래로 물이 빠질 만큼 주세요.',
  high: '흙이 바싹 마르지 않게 촉촉하게 유지하되, 받침에 물이 고이지 않게 하세요.'
}

export function beginnerInfo(plant, profile, date) {
  const match = curatedFor(plant)
  const water = waterNeed(plant, profile, date)
  const difficulty = match?.[2] ?? derivedDifficulty(plant, profile)
  const toxic = match ? match[4] : null
  return {
    difficulty,
    difficultyLabel: difficultyLabels[difficulty],
    estimated: !match,
    water,
    tip: match?.[5] ?? fallbackTips[water],
    toxic,
    toxicLabel: toxic === true ? '개·고양이에게 독성 있음' : toxic === false ? '개·고양이에게 독성 없음(ASPCA)' : '독성 자료 확인 안 됨',
    toxicNote: toxic === true ? '반려동물이 씹지 않도록 손이 닿지 않는 곳에 두세요. 먹었다면 동물병원에 문의하세요.'
      : toxic === false ? '독성은 없지만 많이 먹으면 배탈이 날 수 있어요.'
        : '반려동물이 있다면 닿지 않는 곳에 두는 편이 안전해요.'
  }
}

// 2. 물주기 판단 가이드
const soilMethods = {
  high: {
    title: '손가락 한 마디(약 1cm) 확인',
    how: '검지를 흙에 첫 마디까지 넣어 보세요. 겉흙이 마르기 시작하면 물을 주세요. 이 식물은 흙이 촉촉하게 유지되는 것을 좋아해요.',
    dry: '물 줄 때예요. 화분 아래로 물이 흘러나올 때까지 흠뻑 주세요.',
    moist: '지금이 딱 좋은 상태예요. 내일 다시 확인하세요.',
    wet: '흙이 젖어 있어요. 물을 주지 말고 받침에 고인 물만 버리세요.'
  },
  mid: {
    title: '손가락 두 마디(약 2cm) 확인',
    how: '검지를 흙에 둘째 마디까지 넣어 보세요. 손가락에 흙이 묻어나지 않고 마른 느낌이면 물을 주세요.',
    dry: '물 줄 때예요. 화분 아래로 물이 흘러나올 때까지 흠뻑 주세요.',
    moist: '아직 촉촉해요. 1~2일 뒤 다시 확인하세요.',
    wet: '흙이 젖어 있어요. 물을 주지 말고 2~3일 뒤 다시 확인하세요.'
  },
  low: {
    title: '나무젓가락으로 깊이 확인',
    how: '나무젓가락을 화분 바닥 근처까지 꽂았다가 빼 보세요. 젖은 흙이 묻어나지 않으면 물을 주세요. 화분을 들어 보고 가벼우면 마른 상태예요.',
    dry: '물 줄 때예요. 흠뻑 준 뒤 받침의 물은 꼭 버리세요.',
    moist: '속흙이 아직 촉촉해요. 이 식물은 과습에 약하니 며칠 더 기다리세요.',
    wet: '흙이 젖어 있어요. 절대 더 주지 말고 통풍되는 곳에 두세요.'
  }
}
export const soilStates = [['dry', '말라 있어요'], ['moist', '살짝 촉촉해요'], ['wet', '젖어 있어요']]
export function soilMethod(need) {
  return soilMethods[need] ?? soilMethods.mid
}
export const wateringBasics = [
  '날짜가 됐어도 흙이 젖어 있으면 미루세요. 초보자의 가장 흔한 실패는 물 부족보다 과습이에요.',
  '줄 때는 조금씩 자주가 아니라, 화분 아래로 물이 빠질 만큼 한 번에 흠뻑 주세요.',
  '물을 준 뒤 30분쯤 지나 받침에 고인 물을 버리세요.',
  '겨울이나 흐린 날이 이어지면 흙이 늦게 마르니 확인 간격을 늘리세요.'
]

// 4. 첫 30일 가이드
export const firstMonthSteps = [
  { id: 'spot', from: 0, to: 2, title: '자리 정하기', text: '추천 장소에 두고 한 달 동안은 자주 옮기지 마세요. 처음에는 강한 직사광을 피하세요.' },
  { id: 'soil', from: 0, to: 3, title: '물 주기 전에 흙부터 확인', text: '화원에서 막 물을 줬을 수 있어요. 흙이 젖어 있으면 기다리세요.' },
  { id: 'photo', from: 0, to: 3, title: '첫날 사진 남기기', text: '처음 모습을 성장 기록에 남겨 두면 나중에 변화를 비교하기 좋아요.' },
  { id: 'pests', from: 1, to: 7, title: '벌레 확인', text: '잎 뒷면과 흙 표면에 벌레가 있는지 보세요. 첫 1주는 다른 화분과 조금 떨어뜨려 두면 안전해요.' },
  { id: 'adapt', from: 3, to: 14, title: '적응 몸살 지켜보기', text: '아래 잎 한두 장이 노래지거나 살짝 처지는 건 흔해요. 이 기간에는 비료를 주지 마세요.' },
  { id: 'rhythm', from: 7, to: 30, title: '물주기 리듬 찾기', text: '흙을 확인하고 물 준 날을 기록하면 이 화분이 며칠 만에 마르는지 알게 돼요. 그 간격을 관리 주기로 정하세요.' },
  { id: 'repot', from: 21, to: 30, title: '분갈이 필요 여부 판단', text: '분갈이는 한 달이 지난 뒤에 하세요. 배수구로 뿌리가 나오거나 물이 잘 안 빠질 때만 필요해요.' }
]
export function plantDay(registeredDate, today) {
  if (!registeredDate) return null
  return Math.round((Date.parse(today) - Date.parse(registeredDate)) / 86_400_000)
}

// 1. 증상 진단 도우미
export const symptoms = [
  { id: 'yellow', title: '잎이 노랗게 변해요', causes: [
    { id: 'overwater', name: '과습', check: '흙이 며칠째 젖어 있거나 받침에 물이 고여 있나요? 여러 잎이 함께 노래지고 흙에서 냄새가 나면 과습 가능성이 커요.', fix: '물주기를 멈추고 흙이 마를 때까지 기다리세요. 받침 물을 버리고 통풍되는 곳에 두세요.' },
    { id: 'old', name: '자연스러운 묵은잎 정리', check: '맨 아래 오래된 잎 한두 장만 노래지고 새잎은 건강한가요?', fix: '정상이에요. 완전히 노래지면 떼어 내세요.' },
    { id: 'light', name: '빛 부족', check: '창에서 멀거나 어두운 자리에 오래 있었나요?', fix: '더 밝은 간접광 자리로 천천히 옮기세요.' },
    { id: 'underwater', name: '물 부족', check: '흙이 바싹 말라 화분 벽에서 떨어져 있나요? 잎이 바삭하게 노래지나요?', fix: '화분 아래로 물이 빠질 때까지 흠뻑 주세요. 흙이 물을 튕겨 내면 물을 받은 대야에 화분을 20분쯤 담가 두세요.' }
  ] },
  { id: 'tips', title: '잎 끝이나 가장자리가 갈색으로 말라요', causes: [
    { id: 'dryair', name: '건조한 공기', check: '난방 중이거나 에어컨·난방기 바람이 닿나요? 습도가 40% 아래인가요?', fix: '바람이 직접 닿지 않는 곳으로 옮기고 가습기나 물받침 쟁반으로 주변 습도를 높이세요.' },
    { id: 'underwater', name: '물 부족', check: '흙이 바싹 마른 상태가 자주 있었나요?', fix: '흙 확인 간격을 줄이고 마르면 흠뻑 주세요.' },
    { id: 'salt', name: '비료 과다·염분 쌓임', check: '최근 비료를 자주 줬거나 흙 표면에 하얀 결정이 생겼나요?', fix: '비료를 멈추고 화분 아래로 물을 넉넉히 흘려보내 흙을 헹구세요.' }
  ] },
  { id: 'droop', title: '잎이 축 처지고 시들어요', causes: [
    { id: 'underwater', name: '물 부족', check: '흙이 말라 있고 화분이 가벼운가요?', fix: '흠뻑 물을 주세요. 대부분 몇 시간 안에 회복해요.' },
    { id: 'overwater', name: '과습으로 인한 뿌리 손상', check: '흙이 젖어 있는데도 처지나요? 뿌리가 갈색으로 물러져 있으면 뿌리 썩음이에요.', fix: '물을 멈추세요. 회복이 안 되면 화분에서 꺼내 무른 뿌리를 잘라 내고 새 흙에 심으세요.' },
    { id: 'heat', name: '더위·직사광', check: '한낮에 직사광이 들거나 창가가 뜨거워졌나요?', fix: '커튼으로 빛을 거르고 서늘한 곳으로 옮기세요.' },
    { id: 'cold', name: '추위·찬바람', check: '창문 틈 바람이나 밤사이 기온이 크게 떨어졌나요?', fix: '창에서 떨어뜨리고 찬바람이 닿지 않는 실내로 옮기세요.' }
  ] },
  { id: 'spots', title: '잎에 갈색이나 검은 반점이 생겨요', causes: [
    { id: 'sunburn', name: '햇빛 화상', check: '반점이 햇빛을 받는 쪽 잎에만 있고 하얗거나 갈색으로 바랬나요?', fix: '직사광이 닿지 않게 커튼으로 거르세요. 상한 부분은 회복되지 않으니 보기 싫으면 잘라 내세요.' },
    { id: 'fungus', name: '곰팡이·세균성 병', check: '반점 둘레가 노랗게 번지거나 물에 젖은 듯 보이나요?', fix: '아픈 잎을 떼어 내고 잎에 물이 닿지 않게 하세요. 통풍을 늘리고 퍼지면 원예용 살균제를 검토하세요.' },
    { id: 'overwater', name: '과습', check: '흙이 오래 젖어 있었나요?', fix: '흙이 마를 때까지 물을 멈추세요.' },
    { id: 'cold', name: '냉해', check: '추운 창가나 찬바람에 닿은 뒤 생겼나요?', fix: '따뜻한 곳으로 옮기세요.' }
  ] },
  { id: 'rot', title: '줄기나 밑동이 물러지고 검게 변해요', urgent: true, causes: [
    { id: 'rootrot', name: '과습으로 인한 무름병·뿌리 썩음', check: '흙이 계속 젖어 있었고 밑동을 누르면 물렁한가요?', fix: '바로 물을 멈추고 화분에서 꺼내 무른 뿌리와 줄기를 깨끗한 가위로 잘라 내세요. 마른 새 흙에 심고 며칠 뒤 물을 주세요. 건강한 줄기를 잘라 꺾꽂이로 살릴 수도 있어요.' },
    { id: 'cold', name: '냉해', check: '추운 곳에 있다가 물러졌나요?', fix: '따뜻한 곳으로 옮기고 물을 줄이세요.' }
  ] },
  { id: 'leggy', title: '줄기가 가늘고 길게 웃자라요', causes: [
    { id: 'light', name: '빛 부족', check: '잎 사이 간격이 멀어지고 줄기가 창 쪽으로 휘나요?', fix: '더 밝은 자리로 옮기거나 식물등을 쓰세요. 웃자란 줄기는 봄에 잘라 정리하면 새순이 나와요.' },
    { id: 'overfeed', name: '비료 과다', check: '빛이 부족한 상태에서 비료를 자주 줬나요?', fix: '빛을 먼저 늘리고 비료는 성장기에 제품 기준만큼만 주세요.' }
  ] },
  { id: 'nogrowth', title: '새잎이 안 나고 성장이 멈췄어요', causes: [
    { id: 'season', name: '겨울 휴식기', check: '늦가을이나 겨울인가요? 많은 식물이 이때 거의 자라지 않아요.', fix: '정상이에요. 물을 줄이고 봄까지 기다리세요.' },
    { id: 'light', name: '빛 부족', check: '어두운 자리에 있나요?', fix: '더 밝은 자리로 옮기세요.' },
    { id: 'rootbound', name: '화분이 작음', check: '배수구로 뿌리가 나오거나 물이 금방 빠져나가나요?', fix: '봄·초여름에 한 치수 큰 화분으로 분갈이하세요.' },
    { id: 'nutrient', name: '양분 부족', check: '1년 넘게 분갈이나 비료를 하지 않았나요?', fix: '성장기에 묽게 희석한 비료를 주거나 새 흙으로 바꾸세요.' }
  ] },
  { id: 'drop', title: '잎이 갑자기 많이 떨어져요', causes: [
    { id: 'move', name: '환경 변화', check: '최근에 들여왔거나 자리를 옮겼나요? 고무나무·벤자민 등은 특히 예민해요.', fix: '한 자리에 두고 2~3주 기다리세요. 이 기간에는 비료나 분갈이를 하지 마세요.' },
    { id: 'cold', name: '찬바람·온도 변화', check: '문가나 창가에서 찬바람을 맞았나요?', fix: '온도가 일정한 곳으로 옮기세요.' },
    { id: 'water', name: '물 부족 또는 과습', check: '흙이 바싹 말랐거나 반대로 계속 젖어 있었나요?', fix: '흙 상태를 확인해 물주기를 조절하세요.' }
  ] },
  { id: 'gnats', title: '흙에서 작은 날벌레가 날아다녀요', causes: [
    { id: 'fungusgnat', name: '뿌리파리', check: '흙 표면 근처로 작은 검은 날벌레가 날고 흙이 오래 젖어 있나요?', fix: '겉흙을 충분히 말리세요(번식을 끊는 가장 효과적인 방법). 노란 끈끈이를 꽂아 성충을 잡고, 심하면 겉흙을 마사토로 덮으세요.' }
  ] },
  { id: 'pests', title: '잎에 하얀 솜, 거미줄, 끈적임이 있어요', urgent: true, causes: [
    { id: 'mealybug', name: '깍지벌레', check: '잎겨드랑이에 하얀 솜 같은 덩어리가 있나요?', fix: '알코올을 묻힌 면봉으로 닦아 내고 다른 화분과 떨어뜨리세요. 반복되면 원예용 살충제를 쓰세요.' },
    { id: 'spidermite', name: '응애', check: '잎에 아주 작은 점이 생기고 잎 뒷면에 가는 거미줄이 있나요? 건조할 때 잘 생겨요.', fix: '샤워기로 잎 앞뒷면을 씻어 내고 습도를 높이세요. 다른 화분과 떨어뜨리세요.' },
    { id: 'aphid', name: '진딧물', check: '새순에 작은 벌레가 모여 있고 잎이 끈적이나요?', fix: '물로 씻어 내거나 손으로 제거하고, 많으면 원예용 살충제를 쓰세요.' }
  ] },
  { id: 'mold', title: '흙 표면에 하얀 곰팡이가 생겼어요', causes: [
    { id: 'mold', name: '흙이 오래 젖어 있고 통풍 부족', check: '흙이 늘 축축하고 바람이 잘 안 통하는 자리인가요?', fix: '곰팡이가 핀 겉흙을 걷어 내고 흙을 말리세요. 통풍되는 곳으로 옮기고 물 주는 간격을 늘리세요.' }
  ] },
  { id: 'curl', title: '잎이 안으로 말리거나 오그라들어요', causes: [
    { id: 'underwater', name: '물 부족', check: '흙이 말라 있나요?', fix: '흠뻑 물을 주세요.' },
    { id: 'dryair', name: '건조한 공기·더위', check: '난방 바람이나 뜨거운 창가에 있나요?', fix: '바람이 닿지 않는 곳으로 옮기고 습도를 높이세요.' },
    { id: 'pests', name: '해충', check: '잎 뒷면에 작은 벌레나 거미줄이 있나요?', fix: '위의 해충 항목처럼 씻어 내고 격리하세요.' }
  ] }
]

// 화분 기록을 바탕으로 원인 순서를 조정하고 참고할 점을 알려줍니다.
export function diagnose(symptomId, plant, { profile, today } = {}) {
  const symptom = symptoms.find(({ id }) => id === symptomId)
  if (!symptom) return null
  const hints = []
  const boost = new Map()
  if (plant) {
    const info = beginnerInfo(plant, profile, today)
    const waters = [...new Set([...(plant.routineHistory?.water ?? []), ...(plant.waterDates ?? []), plant.lastWateredDate].filter(Boolean))].sort()
    const last = waters.at(-1)
    const since = last ? Math.round((Date.parse(today) - Date.parse(last)) / 86_400_000) : null
    const soil = plant.soilChecks?.[today]
    const day = plantDay(plant.registeredDate, today)
    const month = Number(String(today).slice(5, 7))
    if (info.water === 'low' && soil !== 'dry') {
      boost.set('overwater', 3); boost.set('rootrot', 3)
      hints.push('이 식물은 지금 계절에 흙이 대부분 마른 뒤 물을 줘야 해서 과습 문제가 가장 흔해요.')
    }
    if (info.water === 'high') {
      boost.set('underwater', 2); boost.set('dryair', 1)
      hints.push('이 식물은 흙이 마르는 것에 예민해서 물 부족 증상이 빨리 나타나요.')
    }
    const recentWaters = waters.filter((date) => Date.parse(today) - Date.parse(date) <= 7 * 86_400_000).length
    if (soil === 'wet' || recentWaters >= 3) {
      boost.set('overwater', (boost.get('overwater') ?? 0) + 2); boost.set('rootrot', (boost.get('rootrot') ?? 0) + 2)
      hints.push(soil === 'wet' ? '오늘 흙이 젖어 있다고 기록했어요. 과습을 먼저 의심해 보세요.' : `최근 7일 동안 물을 ${recentWaters}번 줬어요. 과습을 먼저 의심해 보세요.`)
    }
    if (soil === 'dry' && since === 0) {
      hints.push('오늘 흙이 말라 물을 줬어요. 몇 시간 뒤에도 그대로라면 다른 원인도 확인하세요.')
    } else if (soil === 'dry' || (since !== null && since >= 14 && info.water !== 'low')) {
      boost.set('underwater', (boost.get('underwater') ?? 0) + 4)
      hints.push(soil === 'dry' ? '오늘 흙이 말라 있다고 기록했어요.' : `마지막 물주기 기록이 ${since}일 전이에요.`)
    }
    if (last === undefined) hints.push('물주기 기록이 없어요. 기록을 남기면 원인을 좁히기 쉬워요.')
    if (day !== null && day >= 0 && day <= 30) {
      boost.set('move', 3); boost.set('old', 1)
      hints.push(`들여온 지 ${day + 1}일째예요. 새 환경에 적응하며 잎이 한두 장 상하는 건 흔해요.`)
    }
    if ([11, 12, 1, 2].includes(month)) {
      boost.set('cold', 1); boost.set('dryair', (boost.get('dryair') ?? 0) + 1); boost.set('season', 2)
      hints.push('겨울철에는 찬 창가와 난방 건조, 늦게 마르는 흙을 함께 점검하세요.')
    }
  }
  const causes = symptom.causes.map((cause, index) => ({ ...cause, score: (boost.get(cause.id) ?? 0) - index * 0.1 }))
    .sort((first, second) => second.score - first.score)
  return { symptom, causes, hints }
}

// 3. 내 환경에 맞는 식물 추천
export const recommendQuestions = {
  light: [['bright', '밝은 창가 (햇빛이 몇 시간 들어요)', '높은 광도'], ['medium', '커튼 너머 밝은 곳', '중간 광도'], ['low', '창에서 멀거나 북향 (어두운 편)', '낮은 광도']],
  care: [['often', '자주 들여다볼 수 있어요'], ['weekly', '일주일에 한 번 정도'], ['forget', '자주 잊어버려요']],
  pets: [['none', '없어요'], ['yes', '고양이나 강아지가 있어요']],
  kind: [['any', '상관없어요'], ['leaf', '잎을 보는 식물'], ['flower', '꽃이 피는 식물'], ['succulent', '다육·선인장']]
}

const kindGroups = { leaf: ['관엽', '덩굴', '야자', '고사리', '기타'], flower: ['꽃식물'], succulent: ['다육·선인장'] }

export function recommendPlants(entries, { light = 'medium', care = 'weekly', pets = 'none', kind = 'any', easyOnly = true } = {}, profileFor = (plant) => plant, today) {
  const lightLevel = recommendQuestions.light.find(([id]) => id === light)?.[2]
  const results = []
  const perKey = new Map()
  for (const plant of entries) {
    if (kind !== 'any' && !kindGroups[kind]?.includes(plant.group)) continue
    const profile = profileFor(plant)
    if (!profile?.light?.includes(lightLevel)) continue
    const match = curatedFor(plant)
    const info = beginnerInfo(plant, profile, today)
    if (pets === 'yes' && info.toxic !== false) continue
    if (easyOnly && info.difficulty === 3) continue
    const need = match?.[3] ?? info.water
    if (care === 'forget' && need === 'high') continue
    const reasons = []
    let score = { 1: 4, 2: 1, 3: -2 }[info.difficulty] - (match ? 0 : 1.5)
    if (info.difficulty === 1) reasons.push(match ? '초보자도 키우기 쉬워요' : '자료로 보면 키우기 쉬운 편이에요')
    if (care === 'forget') score += { low: 4, mid: 0, high: -4 }[need]
    if (care === 'weekly') score += { low: 2, mid: 2, high: -1 }[need]
    if (care === 'often') score += { low: 0, mid: 1, high: 2 }[need]
    if (care === 'forget' && need === 'low') reasons.push('물을 자주 안 줘도 돼요')
    if (care === 'often' && need === 'high') reasons.push('자주 돌봐 주면 잘 자라는 식물이에요')
    if (care === 'weekly' && need !== 'high') reasons.push('일주일에 한 번 확인으로 충분해요')
    reasons.push({ bright: '밝은 창가에 맞아요', medium: '커튼 너머 밝은 빛에 맞아요', low: '빛이 적은 곳도 견뎌요' }[light])
    if (pets === 'yes') reasons.push('반려동물에게 독성이 없어요')
    // 같은 종류(예: 드라세나 여러 품종)는 두 개까지만 보여 줍니다.
    const key = match ? match[1].source : plant.name
    const count = perKey.get(key) ?? 0
    if (count >= 2) continue
    perKey.set(key, count + 1)
    results.push({ plant, info, score: score - count * 0.5, reasons, verified: Boolean(match) })
  }
  return results.sort((first, second) => second.score - first.score)
}
