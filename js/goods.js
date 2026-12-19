// What the mall sells, cheapest first. slot: where it is worn ('' = goes on the shelf). Drawings are in wear.js by the same id.
// say: what Korong says trying it on. Brand names and patterns are made up here.
export const GOODS = [
  { id: 'sack', brand: '개렌시아가', name: '검정 봉투', price: 1500, slot: '', say: '봉투 아니고 가방이래. 물어보니까 화내더라' },
  { id: 'shades', brand: '킁찌', name: '콧대 선글라스', price: 2500, slot: 'face', say: '하나도 안 보여. 근데 멋있으면 됐어' },
  { id: 'beanie', brand: '멍클레어', name: '빵빵 비니', price: 3500, slot: 'hat', say: '이불 아니야. 진짜 모자야' },
  { id: 'scarf', brand: '뼈버리', name: '체크 목도리', price: 5000, slot: 'neck', say: '여름에도 할 거야. 비쌌으니까' },
  { id: 'bucket', brand: '뼈버리', name: '버킷햇', price: 7200, slot: 'hat', say: '양동이 쓴 거 아니라고!' },
  { id: 'visor', brand: '개렌시아가', name: '미래 고글', price: 8800, slot: 'face', say: '10년 뒤에 유행한대. 먼저 쓴다' },
  { id: 'bow', brand: '킁찌', name: '왕리본', price: 10500, slot: 'neck', say: '선물은 나야' },
  { id: 'shoes', brand: '개렌시아가', name: '벽돌 운동화', price: 13000, slot: '', say: '발 네 개인데 두 짝만 준대' },
  { id: 'necklace', brand: '코롱티에', name: '금 뼈다귀 목걸이', price: 19000, slot: 'neck', say: '먹으면 안 된대. 이미 핥았는데' },
  { id: 'crown', brand: '코롱티에', name: '왕관', price: 26000, slot: 'hat', say: '산책은 이제 가마 타고 간다' },
  { id: 'tote', brand: '멍르메숑', name: '발도장 토트', price: 32000, slot: '', say: '안에 개껌밖에 없는 건 비밀이야' },
  { id: 'trunk', brand: '멍르메숑', name: '여행 트렁크', price: 40000, slot: '', say: '동네 한 바퀴 도는데 이걸 왜 들어?' },
];
export const item = id => GOODS.find(g => g.id === id);
