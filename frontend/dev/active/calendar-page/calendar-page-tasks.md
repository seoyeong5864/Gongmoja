# calendar-page 작업 목록
최종 수정일: 2026-03-23

## Phase 1: 기반 작업 ✅ 완료
- [x] `types/ipo.ts` → IpoItem, BrokerInfo, ScheduleType, FilterType
- [x] `types/api.ts` → SpringApiResponse<T> 추가
- [x] `lib/utils/format.ts` → deriveScheduleType, calcDday, formatDday 추가

## Phase 2: API 레이어 ✅ 완료
- [x] `lib/mocks/home.ts` → mockWeeklySchedules, mockMonthlySchedules (IpoItem 포맷)
- [x] `lib/api/ipo.ts` → getMonthlyIpo 추가, getWeeklyIpo 타입 수정
- [x] `hooks/queries/useIpoQueries.ts` → useMonthlyIpo 추가, useWeeklyIpo 타입 수정
- [x] `lib/msw/handlers.ts` → monthly 핸들러 추가, weekly SpringApiResponse 래핑

## Phase 3: 기존 컴포넌트 마이그레이션 ✅ 완료
- [x] `components/ipo/IpoCard.tsx` → IpoItem 기반, SUBSCRIPTION 전용 레이아웃
- [x] `components/ipo/SubscriptionDdayCard.tsx` → IpoItem 기반, 새 디자인
- [x] `components/ipo/IpoCardList.tsx` → IpoItem 기반, 지난 일정 필터링
- [x] `components/ipo/BrokerBadges.tsx` → 공유 컴포넌트 신규 생성
- [x] `components/ipo/SubscriptionButton.tsx` → 미지원 모달 버튼 신규 생성
- [x] `components/ui/dialog.tsx` → Shadcn Dialog 추가

## Phase 4: 캘린더 구현 ✅ 완료
- [x] `components/calendar/CalendarHeader.tsx`
- [x] `components/calendar/CalendarGrid.tsx`
- [x] `components/calendar/CalendarView.tsx`
- [x] `lib/utils/calendar.ts` → buildEventMap, toDateStr
- [x] `app/(main)/calendar/page.tsx`
- [x] `app/(main)/calendar/loading.tsx`
- [x] `app/(main)/calendar/error.tsx`

## Phase 5: 검증 ⏳ 미완료
- [ ] `next build` 통과 확인
- [ ] 홈 페이지 — 지난 일정 필터링 동작 확인
- [ ] 홈 페이지 — D-Day 카드 디자인 확인
- [ ] 캘린더 — 청약 바, 상장/환불 뱃지 렌더링 확인
- [ ] 캘린더 — 날짜 선택 → 카드 목록 표시 확인
- [ ] 캘린더 — 월 이동 ±1 제한 동작 확인
- [ ] 캘린더 — 필터 탭 동작 확인

## ⚠️ 다음 세션 시작 전 확인 필요
- [ ] IpoCard.tsx가 `IpoItem` 기반인지 확인 (롤백 의심 상황 — context.md 참고)
- [ ] SubscriptionDdayCard.tsx, IpoCardList.tsx 동일 확인
- [ ] 문제 있으면 커밋 `af775a9`, `9def9a4` 내용으로 복구
