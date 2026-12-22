// 뉴스 소스 목록. 소스를 추가하거나 빼려면 이 파일만 고치면 됩니다.
// filter: true  → 종합 피드이므로 반도체 관련 기사만 골라냅니다.
const google = (q, lang) =>
  'https://news.google.com/rss/search?q=' + encodeURIComponent(q + ' when:1d') +
  (lang === 'ko' ? '&hl=ko&gl=KR&ceid=KR:ko' : '&hl=en-US&gl=US&ceid=US:en');

export const FEEDS = [
  { name: '구글 뉴스 · 반도체', lang: 'ko', url: google('반도체', 'ko') },
  { name: '구글 뉴스 · 기업', lang: 'ko', filter: true, url: google('삼성전자 OR SK하이닉스 OR TSMC OR 엔비디아', 'ko') },
  { name: '구글 뉴스 · 기술', lang: 'ko', filter: true, url: google('HBM OR 파운드리 OR D램 OR "AI 반도체"', 'ko') },
  { name: '구글 뉴스 · 해외', lang: 'en', url: google('semiconductor', 'en') },

  { name: '전자신문', lang: 'ko', filter: true, url: 'https://rss.etnews.com/Section901.xml' },
  { name: '디일렉', lang: 'ko', filter: true, url: 'https://www.thelec.kr/rss/allArticle.xml' },
  { name: '한국경제', lang: 'ko', filter: true, url: 'https://www.hankyung.com/feed/it' },
  { name: '매일경제', lang: 'ko', filter: true, url: 'https://www.mk.co.kr/rss/50300009/' },

  { name: 'EE Times', lang: 'en', url: 'https://www.eetimes.com/feed/' },
  { name: 'Semiconductor Engineering', lang: 'en', url: 'https://semiengineering.com/feed/' },
  { name: 'Semiconductor Digest', lang: 'en', url: 'https://www.semiconductor-digest.com/feed/' },
  { name: "Tom's Hardware", lang: 'en', url: 'https://www.tomshardware.com/feeds/tag/semiconductors' },
];

export const RELEVANT =
  /반도체|파운드리|웨이퍼|메모리|D램|낸드|팹리스|노광|하이닉스|AI\s?칩|\b(HBM\d?E?|DRAM|NAND|TSMC|ASML|EUV|GPU|NPU|semiconductors?|chipmakers?|foundry|wafers?)(?![a-z])/i;

// 한 기사가 여러 주제에 속할 수 있습니다. 어디에도 안 맞으면 '반도체 전반'에서만 보입니다.
export const TOPICS = {
  company:
    /삼성전자|하이닉스|엔비디아|마이크론|인텔|퀄컴|브로드컴|키옥시아|한미반도체|DB하이텍|\b(TSMC|ASML|AMD|Samsung|SK hynix|Nvidia|Intel|Micron|Qualcomm|Broadcom|Kioxia|SMIC|Applied Materials|Lam Research)(?![a-z])/i,
  tech:
    /파운드리|패키징|웨이퍼|D램|낸드|나노|노광|공정|수율|유리기판|AI\s?칩|AI\s?반도체|\b(HBM\d?E?|EUV|DRAM|NAND|GPU|NPU|CXL|chiplets?|packaging|foundry|wafers?|lithography|\d+\s?nm)(?![a-z])/i,
  market:
    /주가|증시|코스피|코스닥|실적|영업이익|매출|수출|규제|관세|보조금|특별법|정책|정부|투자|가격|시총|\b(stocks?|shares|earnings|revenue|tariffs?|exports?|sanctions?|subsid(?:y|ies)|CHIPS Act|policy|prices?|invest(?:ment|s|ors?)?)(?![a-z])/i,
};
