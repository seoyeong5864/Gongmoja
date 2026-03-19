# main-page Context
Last Updated: 2026-03-18

## SESSION PROGRESS

### ✅ COMPLETED
- 메인 페이지 전체 구현 완료
- MSW + TanStack Query 목 데이터 연동
- 버그 수정 4건
- proxy.ts 삭제 (미들웨어 불필요 결정)
- 커밋 7개로 분리하여 완료
- layout.tsx Noto Sans KR 중복 선언 수정
- 전역 스크롤바 숨김 처리

### 🟡 IN PROGRESS
- 없음

### ⚠️ BLOCKERS
- API DTO 미확정 — types/ipo.ts, types/portfolio.ts는 백엔드 DTO 확정 후 조정 필요

## 미커밋 변경사항 (다음 커밋 필요)
- `app/layout.tsx` — notoSansKR 중복 선언 제거
- `app/globals.css` — 전역 스크롤바 숨김 (`.scrollbar-hide` → `*` 전역 적용)
- `components/ipo/IpoCardList.tsx` — 린터에 의한 포맷팅 변경

## 아키텍처 결정 사항

### 미들웨어(proxy.ts) 삭제
- Next.js 16 기준 미들웨어 파일명은 `proxy.ts` (v16 이전은 `middleware.ts`)
- 현재 앱은 모든 페이지가 로그인/비로그인 공용 → 미들웨어 불필요
- 로그인 필수 페이지(/my 등) 생기면 그때 proxy.ts 재생성

### MSW + Server Component 데이터 흐름
```
Server Component
  → lib/api/[domain].ts → apiClient.get('/api/...')
  → API_BASE_URL=http://localhost:3000 (.env.development.local)
  → (현재 app/api/ route.ts 삭제됨 — Server Component에서 직접 fetch 안 함)

Client Component
  → hooks/queries/use*Queries.ts (useSuspenseQuery)
  → apiBrowser.get('/...') → /api/... 자동 prefix
  → MSW 인터셉트 → mock data 반환
```

### 웹뷰 레이아웃 구조
```
<div class="flex min-h-screen justify-center bg-gray-200">
  <div class="flex h-screen max-w-[430px] flex-col bg-gray-50 shadow-xl">
    <Header class="shrink-0" />
    <main class="scrollbar-hide flex-1 overflow-y-auto">{children}</main>
    <BottomNav class="shrink-0" />
  </div>
</div>
```

### isLoggedIn 처리
- 개발 환경: 항상 true (`process.env.NODE_ENV === 'development'`)
- 운영 환경: `cookieStore.get('accessToken')` 존재 여부

## Key Files

| 파일 | 역할 | 상태 |
|------|------|------|
| `types/ipo.ts` | IpoSchedule 타입 | ✅ |
| `types/portfolio.ts` | PortfolioReport 타입 | ✅ |
| `lib/utils/format.ts` | formatDday, formatAmount 등 | ✅ |
| `lib/mocks/home.ts` | 목 데이터 (6개 일정) | ✅ |
| `lib/msw/handlers.ts` | MSW 핸들러 | ✅ |
| `lib/api/ipo.ts` | Server용 getWeeklyIpo() | ✅ |
| `lib/api/portfolio.ts` | Server용 getPortfolioReport() | ✅ |
| `hooks/queries/useIpoQueries.ts` | useWeeklyIpo() | ✅ |
| `hooks/queries/usePortfolioQueries.ts` | usePortfolioReport() | ✅ |
| `components/portfolio/MyPortfolio.tsx` | 포트폴리오 요약 | ✅ |
| `components/ipo/IpoCard.tsx` | 공통 카드 | ✅ |
| `components/ipo/SubscriptionDdayCard.tsx` | D-Day 카드 | ✅ |
| `components/ipo/IpoCardList.tsx` | 필터 + 목록 | ✅ |
| `components/layout/Header.tsx` | 앱 헤더 | ✅ |
| `components/layout/BottomNav.tsx` | 하단 네비게이션 | ✅ |
| `app/(main)/layout.tsx` | 웹뷰 레이아웃 | ✅ |
| `app/(main)/home/page.tsx` | 메인 페이지 | ✅ |
| `app/(main)/home/loading.tsx` | 스켈레톤 | ✅ |
| `app/(main)/home/error.tsx` | 에러 바운더리 | ✅ |
| `app/layout.tsx` | 루트 레이아웃 | ✅ 수정됨(미커밋) |
| `app/globals.css` | 전역 스타일 | ✅ 수정됨(미커밋) |

## Quick Resume
1. 미커밋 변경사항 커밋 (layout.tsx 중복 선언 수정, globals.css 전역 스크롤바)
2. 다음 페이지 구현 시작 (/schedule, /community, /my 중 하나)
3. 즐겨찾기 API 연동 (IpoCardList.tsx toggleFavorite에 TODO 있음)
4. 백엔드 DTO 확정 후 types/ 조정
