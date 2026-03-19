# main-page Tasks
Last Updated: 2026-03-18

## Phase 1: Foundation ✅ DONE
- [x] types/ipo.ts
- [x] types/portfolio.ts
- [x] lib/utils/format.ts

## Phase 2: Core Features ✅ DONE
- [x] components/portfolio/MyPortfolio.tsx
- [x] components/ipo/IpoCard.tsx
- [x] components/ipo/SubscriptionDdayCard.tsx
- [x] components/ipo/IpoCardList.tsx
- [x] app/(main)/home/page.tsx
- [x] app/(main)/layout.tsx
- [x] components/layout/Header.tsx
- [x] components/layout/BottomNav.tsx

## Phase 3: Error Handling ✅ DONE
- [x] app/(main)/home/loading.tsx
- [x] app/(main)/home/error.tsx

## Phase 4: Mock Data & API ✅ DONE
- [x] lib/mocks/home.ts
- [x] lib/msw/handlers.ts + browser.ts
- [x] lib/api/ipo.ts + portfolio.ts
- [x] hooks/queries/useIpoQueries.ts
- [x] hooks/queries/usePortfolioQueries.ts
- [x] .env.development.local

## Phase 5: 버그 수정 & 정리 ✅ DONE
- [x] app/page.tsx — redirect('/home')
- [x] IpoCardList.tsx — dead code 제거
- [x] SubscriptionDdayCard.tsx — 라벨 수정
- [x] MyPortfolio.tsx — 음수 수익 기호 수정
- [x] proxy.ts — 삭제
- [x] app/api/ 디렉토리 — 삭제 (불필요)

## Phase 6: 커밋 & 마무리 ✅ DONE
- [x] 커밋 7개 분리 완료
- [x] PR.md 작성 완료

## Phase 7: 미커밋 수정사항 ⏳ TODO (다음 세션 시작 시)
- [ ] app/layout.tsx notoSansKR 중복 선언 수정 커밋
- [ ] app/globals.css 전역 스크롤바 숨김 커밋

## 향후 작업
- [ ] 즐겨찾기 API 연동: POST /api/ipo/{stockId}/favorite
- [ ] 백엔드 DTO 확정 후 types/ipo.ts, types/portfolio.ts 필드 점검
- [ ] 로그인 필수 페이지 생기면 proxy.ts 재생성 (Next.js 16 기준)
