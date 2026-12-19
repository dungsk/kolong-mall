// Real bags. Every number here was looked up on 2026-12-20; src says where. Words are ours, not the brands'.
// size: outside w x h x d in cm. price: won, or usd when no Korean price could be confirmed. at: when that price was true, or when it was looked up.
// hint: how a customer asks for it, answered by the story. shape: the drawing in bag-draw.js.
export const RATE = 1338; // won to a dollar, closing rate of 2026-12-18
const LV = '루이 비통', CH = '샤넬', HE = '에르메스', GU = '구찌';
const lvKr = p => 'https://kr.louisvuitton.com/kor-kr/' + p, lvList = lvKr('recommendations/womenbestseller');
const guKr = p => 'https://www.gucci.com/kr/ko/pr/women/' + p;
const LOOKED = '2026-12-20 공식 사이트', SOTHEBY = 'https://www.sothebys.com/en/articles/';

export const BAGS = [
  { id: 'speedy', shape: 'speedy', brand: LV, name: '스피디 반둘리에 25', year: 1930, by: '', size: [25, 19, 15], made: '코팅 캔버스', price: 2880000, at: LOOKED,
    story: ['처음 이름은 익스프레스였어요. 여행 가방 키폴을 작게 줄인 거예요.', '루이 비통 말로는 25 사이즈는 1965년에 오드리 헵번이 따로 맞춘 데서 나왔대요.'], hint: '배우가 작게 맞춰서 나온 가방',
    src: [['값', lvList], ['크기', 'https://eu.louisvuitton.com/eng-e1/products/speedy-bandouliere-25-monogram-008774/M41113'], ['이야기', SOTHEBY + 'louis-vuitton-speedy-a-centurys-most-coveted-handbag']] },
  { id: 'neverfull', shape: 'neverfull', brand: LV, name: '네버풀 MM', year: 2007, by: '', size: [31, 28, 14], made: '코팅 캔버스', price: 2910000, at: LOOKED,
    story: ['이름이 절대 안 찬다는 뜻이에요.', '브랜드는 100kg까지 버틴다고 해요. 가방보다 어깨가 먼저 끝나요.'], hint: '100kg도 든다고 큰소리친 가방',
    src: [['값', lvList], ['크기', 'https://eu.louisvuitton.com/eng-e1/products/neverfull-mm-monogram-007653/M41177'], ['이야기', 'https://en.louisvuitton.com/eng-nl/stories/neverfull']] },
  { id: 'alma', shape: 'alma', brand: LV, name: '알마 BB', year: 1934, by: '가스통 루이 비통', size: [23.5, 17.5, 11.5], made: '코팅 캔버스', price: 2880000, at: LOOKED,
    story: ['파리의 알마 광장에서 이름을 따 왔어요.', '스콰이어, 샹젤리제를 거쳐서 세 번째로 얻은 이름이라고 전해져요.'], hint: '이름을 두 번이나 갈아 치운 가방',
    src: [['값', lvList], ['크기', 'https://uk.louisvuitton.com/eng-gb/products/alma-bb-monogram-000539/M53152'], ['이야기', SOTHEBY + 'louis-vuitton-alma-a-quintessential-piece-of-handbag-history']] },
  { id: 'noe', shape: 'noe', brand: LV, name: '노에 BB', year: 1932, by: '가스통 루이 비통', size: [22, 24, 15], made: '코팅 캔버스', price: 2970000, at: LOOKED,
    story: ['샴페인 만드는 사람이 병 다섯 개 들어갈 가방을 부탁해서 나왔어요.', '이건 작은 BB라서 병 하나도 머리가 삐져나와요.'], hint: '술병 나르려고 만든 가방',
    src: [['값', lvKr('women/handbags/monogram-signature/noe/_/N-t1ci1i32-akc4rv3f')], ['크기', 'https://en.louisvuitton.com/eng-nl/products/noe-bb-monogram-006406/M40817'], ['이야기', 'https://us.louisvuitton.com/eng-us/stories/noe']] },
  { id: 'keepall', shape: 'keepall', brand: LV, name: '키폴 반둘리에 55', year: 1930, by: '', size: [55, 31, 26], made: '코팅 캔버스', price: 4100000, at: LOOKED,
    story: ['처음 이름은 티앙투. 프랑스말로 다 들어간다는 뜻이에요.', '처음엔 면 캔버스로 만들었고, 무늬 있는 캔버스는 1960년대부터예요.'], hint: '다 들어간다고 이름 지은 여행 가방',
    src: [['값과 크기', lvKr('products/hot-stamping-000699/N41429')], ['이야기', 'https://us.louisvuitton.com/eng-us/magazine/articles/heritage']] },

  { id: 'flap', shape: 'flap', brand: CH, name: '클래식 11.12 미디엄', year: 1983, by: '칼 라거펠트', size: [25.5, 15.5, 6.5], made: '양가죽', price: 18800000, at: '2026-07-14 기사',
    story: ['제품 번호 A01112에서 이름이 나왔어요. 공식 이름이 된 건 2021년이에요.', '하나 만드는 데 180단계가 넘게 걸린대요.'], hint: '제품 번호가 이름이 된 가방',
    src: [['값', 'https://www.fnnews.com/news/202607141028434151'], ['크기', 'https://www.chanel.com/au/fashion/p/A01112Y0129594305/classic-11-12-handbag-lambskin/'], ['이야기', 'https://www.chanel.com/ro/fashion/handbags/classic/']] },
  { id: 'reissue', shape: 'reissue', brand: CH, name: '2.55', year: 1955, by: '가브리엘 샤넬', size: [24, 16, 7.5], made: '소가죽', usd: 11700, at: LOOKED,
    story: ['1955년 2월에 태어나서 2.55예요.', '안감이 와인색인 건 샤넬이 어릴 때 지낸 수녀원 교복 색이라는 말이 있어요.'], hint: '생일이 곧 이름인 가방',
    src: [['값', 'https://www.chanel.com/us/fashion/p/A37586Y04634C3906/2-55-handbag-aged-calfskin-gold-tone-metal/'], ['이야기', 'https://en.wikipedia.org/wiki/Chanel_2.55']] },
  { id: 'boy', shape: 'boy', brand: CH, name: '보이 샤넬', year: 2011, by: '칼 라거펠트', size: [25, 15, 9], made: '소가죽', price: 12350000, at: '2026-07-14 기사', note: '기사에 어느 크기인지는 안 적혀 있어요.',
    story: ['샤넬이 사랑한 폴로 선수 보이 카펠한테서 이름을 따 왔어요.', '모양은 사냥할 때 총알 넣던 가방에서 왔대요.'], hint: '사랑한 사람 이름이 붙은 가방',
    src: [['값', 'https://www.fnnews.com/news/202607141028434151'], ['크기', 'https://www.chanel.com/us/fashion/p/A67086Y0995394305/boy-chanel-handbag-calfskin-ruthenium-finish-metal/'], ['이야기', SOTHEBY + 'chanel-boy-bag-the-it-girl-staple']] },
  { id: 'c22', shape: 'slouch', brand: CH, name: '샤넬 22 스몰', year: 2022, by: '비르지니 비아르', size: [37, 35, 7], made: '소가죽', usd: 6100, at: LOOKED,
    story: ['스몰인데 가로가 37cm예요. 이름을 믿으면 안 돼요.', '향수 N°22에서 온 이름이라는 말도, 2022년이라서라는 말도 있어요.'], hint: '스몰이라더니 하나도 안 작은 가방',
    src: [['값', 'https://www.chanel.com/us/fashion/p/AS3260B1905994305/chanel-22-small-handbag-shiny-calfskin-gold-tone-metal/'], ['크기', 'https://www.chanel.com/gb/fashion/p/AS3260B1905994305/chanel-22-small-handbag-shiny-calfskin-gold-tone-metal/'], ['이야기', SOTHEBY + 'a-complete-guide-to-the-chanel-22-bag']] },

  { id: 'birkin', shape: 'birkin', brand: HE, name: '버킨 30', year: 1985, by: '장 루이 뒤마', size: [30, 22, 16], made: '소가죽', usd: 14900, at: '2026-01-27 소더비 글',
    story: ['비행기에서 만난 제인 버킨한테 에르메스 사장이 그려 준 가방이에요.', '버킨이 들던 첫 번째 가방은 2025년 경매에서 1,010만 달러에 팔렸어요. 손톱깎이까지 달려 있었어요.'], hint: '비행기 안에서 태어난 가방',
    src: [['값', SOTHEBY + 'higher-hermes-bag-prices-in-2026-what-you-need-to-know'], ['크기', SOTHEBY + 'the-best-birkin-sizes-for-your-lifestyle'], ['이야기', SOTHEBY + '7-secret-details-about-jane-birkins-original-birkin-revealed']] },
  { id: 'kelly', shape: 'kelly', brand: HE, name: '켈리 28', year: 1935, by: '로베르 뒤마', size: [28, 22, 10], made: '소가죽', usd: 14400, at: '2026-01-27 소더비 글',
    story: ['처음 이름은 삭 아 데페슈. 서류 넣는 가방이었어요.', '1956년에 모나코 왕비 그레이스 켈리가 이걸로 부른 배를 가렸고, 나중에 이름이 켈리가 됐어요.'], hint: '왕비가 배를 가린 가방',
    src: [['값', SOTHEBY + 'higher-hermes-bag-prices-in-2026-what-you-need-to-know'], ['크기', 'https://www.pursebop.com/hermes-birkin-vs-kelly-101/'], ['이야기', 'https://en.wikipedia.org/wiki/Kelly_bag']] },
  { id: 'constance', shape: 'constance', brand: HE, name: '콘스탄스 18', year: 1959, by: '카트린 샤이에', size: [18, 15, 4], made: '소가죽', usd: 9700, at: '2026년 소더비 글',
    story: ['디자이너가 갓 태어난 딸 이름을 그대로 붙였어요.', '소더비는 1959년, 에르메스는 1967년에 나왔다고 해서 나이가 헷갈려요.'], hint: '갓난아기 이름이 붙은 가방',
    src: [['값과 이야기', SOTHEBY + 'all-about-the-hermes-constance'], ['크기', 'https://www.pursebop.com/the-comprehensive-guide-to-hermes-mini-bags/']] },
  { id: 'picotin', shape: 'picotin', brand: HE, name: '피코탄 락 18', year: 2002, by: '', size: [18, 19, 13], made: '소가죽', price: 5450000, at: '2026-01-05 기사',
    story: ['말한테 먹이 줄 때 쓰던 자루 모양이에요. 이름은 귀리 재는 단위고요.', '가볍게 만들려고 안감을 안 넣었어요.'], hint: '말 밥 자루였던 가방',
    src: [['값', 'https://www.newsis.com/view/NISX20260105_0003465013'], ['크기', 'https://www.hermes.com/kr/ko/product/picotin-lock-18-%EB%B0%B1-H056289CC89/'], ['이야기', SOTHEBY + 'the-hermes-picotin-functional-and-stylish']] },

  { id: 'jackie', shape: 'jackie', brand: GU, name: '재키 1961 스몰', year: 1961, by: '', size: [29, 19, 5], made: '코팅 캔버스', price: 4100000, at: LOOKED,
    story: ['재클린 케네디가 하도 들고 다녀서 재키가 됐어요.', '사진 찍는 사람들한테서 얼굴을 가릴 때 썼다는 얘기가 있어요.'], hint: '대통령 부인 별명이 붙은 가방',
    src: [['값', guKr('womens-handbags/womens-hobos-shoulder-bags/womens-hobo-bags/jackie-1961-small-shoulder-bag-p-636706HUHHG8565')], ['크기', 'https://www.net-a-porter.com/en-us/shop/product/gucci/bags/shoulder-bags/jackie-1961-small-webbing-trimmed-coated-canvas-and-leather-shoulder-bag/17476499600002972'], ['이야기', 'https://www.aol.com/jackie-kennedy-got-gucci-bag-110000266.html']] },
  { id: 'bamboo', shape: 'bamboo', brand: GU, name: '뱀부 1947 스몰', year: 1947, by: '구찌오 구찌', size: [21, 15, 7], made: '소가죽', price: 6700000, at: LOOKED,
    story: ['전쟁이 끝나고 가죽이 모자라서 손잡이를 대나무로 만들었어요.', '대나무를 불에 쬐어서 사람 손으로 구부려요.'], hint: '재료가 모자라서 태어난 가방',
    src: [['값과 크기', guKr('gucci-bamboo-1947/gucci-bamboo-1947-small-top-handle-bag-p-67579710ODT1060')], ['이야기', 'https://www.harpersbazaar.com.sg/fashion/fashion_news-trends/gucci-bamboo-1947-bag']] },
  { id: 'horsebit', shape: 'horsebit', brand: GU, name: '홀스빗 1955 숄더백', year: 1955, by: '', size: [25, 18, 8], made: '소가죽', price: 4300000, at: LOOKED,
    story: ['가운데 쇠 장식은 말 입에 물리는 재갈 모양이에요.', '이 장식은 1953년에 구두에 먼저 달렸어요. 로퍼가 형이에요.'], hint: '구두한테 장식을 물려받은 가방',
    src: [['값과 크기', guKr('handbags/shoulder-bags-for-women/gucci-horsebit-1955-small-shoulder-bag-p-6022041DB0G2361')], ['이야기', 'https://vogue.sg/gucci-horsebit-1955/']] },
  { id: 'dionysus', shape: 'dionysus', brand: GU, name: '디오니서스 스몰', year: 2015, by: '알레산드로 미켈레', size: [28, 17, 9], made: '코팅 캔버스', price: 4100000, at: LOOKED,
    story: ['잠금 장식 양 끝에 호랑이 머리가 하나씩 달려 있어요.', '디오니소스 신이 호랑이를 타고 강을 건넌 신화에서 왔대요.'], hint: '호랑이 두 마리가 지키는 가방',
    src: [['값과 크기', guKr('handbags/shoulder-bags-for-women/chain-bags-for-women/dionysus-small-shoulder-bag-p-400249KHNRN8642')], ['이야기', 'https://www.bustle.com/style/gucci-dionysus-bag']] },
].map(b => ({ ...b, won: b.price || Math.round(b.usd * RATE / 10000) * 10000 }));
export const bag = id => BAGS.find(b => b.id === id);
/** In the mall a bag costs a thousandth of its real price, and is kept there under this key. */
export const KEY = 'bag:', mini = b => Math.round(b.won / 1000);

// things to put in, real sizes in cm, longest side first
export const THINGS = [
  { id: 'phone', name: '휴대폰', size: [16.3, 7.8, 0.9], ask: '휴대폰이 들어가야 해' },
  { id: 'wallet', name: '장지갑', size: [19.5, 9.5, 2.5], ask: '장지갑이 들어가야 해' },
  { id: 'tumbler', name: '텀블러', size: [20, 7.5, 7.5], ask: '텀블러가 들어가야 해' },
  { id: 'umbrella', name: '접는 우산', size: [24, 5.5, 5.5], ask: '접는 우산이 들어가야 해' },
  { id: 'laptop', name: '13인치 노트북', size: [30.4, 21.5, 1.2], ask: '13인치 노트북이 들어가야 해' },
];
