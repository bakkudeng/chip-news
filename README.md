# 반도체 속보판

국내외 반도체 기사를 RSS로 모아 1분마다 갱신하는 웹앱입니다. 외부 패키지와 API 키가 필요 없습니다.

## 내 PC에서 실행

Node.js 20 이상이 필요합니다.

```
npm start            # http://localhost:3000
npm run check-feeds  # 뉴스 소스별 동작 확인
npm test
```

`index.html`만 더블클릭하면 기사를 가져오지 못합니다. 반드시 서버로 실행하세요.

## 인터넷에 배포 (Vercel)

1. 이 폴더에서 `npx vercel`을 실행하고 로그인합니다.
2. 질문에는 기본값으로 답합니다. 빌드 설정은 필요 없습니다.
3. 확인 후 `npx vercel --prod`로 정식 배포합니다.

## 인터넷에 배포 (GitHub Pages)

저장소의 Settings > Pages에서 Source를 **GitHub Actions**로 바꾸면 `.github/workflows/pages.yml`이 약 5분마다 기사를 모아 게시합니다. GitHub 사정에 따라 더 늦어질 수 있습니다.
공개 저장소에 60일 동안 활동이 없으면 GitHub가 예약 실행을 끕니다. Actions 탭에서 다시 켤 수 있습니다.

## 구조

- `public/index.html`: 화면
- `api/news.js`: 기사 수집 API
- `lib/feeds.js`: 뉴스 소스, 관련 기사 키워드, 주제 분류. 소스 변경은 여기서 합니다.
- `lib/group.js`: 같은 소식을 다룬 기사 묶기. 묶는 기준은 `THRESHOLD`로 조절합니다.
- `lib/collect.js`, `lib/parse.js`: 수집, 중복 제거, RSS 해석
- `server.js`: 로컬 실행용 서버

## 알아둘 점

- 북마크, 읽음 표시, 알림 설정은 브라우저에 저장되어 기기 간에 공유되지 않습니다.
- 비슷한 기사 묶기는 제목만 비교하므로, 표현이 많이 다르면 따로 보이거나 드물게 다른 소식이 섞일 수 있습니다.
- 알림은 페이지가 열려 있을 때만 동작합니다.
- 구글 뉴스와 언론사가 새 기사를 피드에 올리는 시점에 따라 실제 발행보다 늦게 보일 수 있습니다.
- 제목과 짧은 요약만 보여주고 원문으로 연결합니다. 상업적으로 공개하려면 각 언론사의 RSS 이용 조건을 확인하세요.
