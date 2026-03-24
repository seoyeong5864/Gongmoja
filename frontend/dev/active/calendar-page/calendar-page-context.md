# calendar-page 진행 상황
최종 수정일: 2026-03-23

## 세션 진행 상황

### ✅ 완료
- IpoItem 타입 시스템 및 API 연동 개편
- MSW 목업 데이터 구성 (주간 + 월간)
- 공모주 일정 캘린더 페이지 구현 (`/calendar`)
- 공모주 카드 UI 전면 개편
- BrokerBadges, SubscriptionButton 공유 컴포넌트 분리
- Shadcn Dialog 추가 및 청약 버튼 미지원 모달 연결
- 홈 화면 지난 일정 필터링
- 5개 커밋으로 분리하여 `fe/feat/#14/portfolio-page` 브랜치에 push 완료

### 🟡 진행 중
- 없음 (이번 세션 작업 전부 완료 및 push)

### ⚠️ 블로커 / 주의사항

#### IpoCard.tsx가 두 버전 공존 중 (중요!)
사용자가 push 후 IpoCard.tsx, SubscriptionDdayCard.tsx, IpoCardList.tsx가
**이전 IpoSchedule 타입 기반으로 롤백**되어 있음 (system-reminder로 확인).
원인은 불명확(팀원 다른 커밋 또는 git 충돌 가능성).

현재 파일 상태:
- `IpoCard.tsx` → 옛날 `IpoSchedule` 타입 사용 중 (`stockId`, `scheduleType`, `dday` 직접 구조분해)
- `SubscriptionDdayCard.tsx` → 옛날 `IpoSchedule` 타입 사용 중 (`avgAllotment` 등)
- `IpoCardList.tsx` → 옛날 `IpoSchedule` 타입 사용 중 (`s.isFavorite`, `s.stockId`)

반면 캘린더 관련 파일(CalendarView, CalendarGrid 등)과 types/ipo.ts, BrokerBadges,
SubscriptionButton은 새로운 `IpoItem` 기반으로 정상.

**다음 세션 시작 시 확인해야 할 것**:
1. `git log --oneline -10` 으로 브랜치 상태 확인
2. 위 3개 파일이 `IpoItem` 기반인지 확인
3. 아니라면 push된 커밋(af775a9, 9def9a4)의 내용으로 복구 필요

## 주요 파일

### 신규 생성
- `app/(main)/calendar/page.tsx` — 캘린더 페이지 (Server Component)
- `app/(main)/calendar/loading.tsx` — 로딩 UI
- `app/(main)/calendar/error.tsx` — 에러 바운더리
- `components/calendar/CalendarView.tsx` — 캘린더 메인 (Client)
- `components/calendar/CalendarGrid.tsx` — 달력 그리드 + 청약 바 렌더링
- `components/calendar/CalendarHeader.tsx` — 월 헤더 + 이동 버튼
- `components/ipo/BrokerBadges.tsx` — 브로커 pill 뱃지 공유 컴포넌트
- `components/ipo/SubscriptionButton.tsx` — 청약하기 버튼 + 미지원 모달
- `components/ui/dialog.tsx` — Shadcn Dialog (npx shadcn add dialog로 추가)
- `lib/utils/calendar.ts` — buildEventMap, toDateStr 유틸

### 수정
- `types/ipo.ts` — IpoItem, BrokerInfo, IpoScheduleResult 타입
- `types/api.ts` — SpringApiResponse<T> 추가
- `lib/api/ipo.ts` — getWeeklyIpo, getMonthlyIpo
- `lib/utils/format.ts` — deriveScheduleType, calcDday, formatDday
- `hooks/queries/useIpoQueries.ts` — useWeeklyIpo, useMonthlyIpo
- `lib/mocks/home.ts` — 주간/월간 목업 데이터
- `lib/msw/handlers.ts` — weekly/monthly 핸들러
- `components/ipo/IpoCard.tsx` — IpoItem 기반, SUBSCRIPTION 전용 레이아웃
- `components/ipo/SubscriptionDdayCard.tsx` — IpoItem 기반, 새 디자인
- `components/ipo/IpoCardList.tsx` — IpoItem 기반, 지난 일정 필터링

## 결정 사항

### CalendarGrid 청약 바 렌더링 방식
**결정**: 퍼셀(per-cell) amber 배경 + absolute 텍스트 오버레이 방식
**이유**: CSS Grid에서 "빈 칸 없음"과 "회사명 전체 너비 표시"를 동시에 만족시키는 유일한 방법
- 각 셀이 자신의 amber 배경을 담당 → 빈 칸 없음 ✓
- 시작 셀에서 `position: absolute` + `width: calc(N * 100%)` + `z-index: 10` → 전체 바 너비에 회사명 표시 ✓

### SubscriptionButton 분리 이유
`useState`가 필요한 모달 로직을 카드 컴포넌트에 직접 넣으면 `'use client'` 전파 범위가 늘어남.
별도 Client Component로 분리해 카드 자체는 Server/Client 경계 유지.

### IpoCard SUBSCRIPTION 분기 렌더링
D-Day/비D-Day 구분을 `isToday` 플래그 하나로:
- `isToday` → 오렌지 보더 + orange-50 필드 박스 + 청약 버튼 표시
- `!isToday` → 보더 없음 + gray-50 필드 박스 + 버튼 없음

### 홈 지난 일정 필터링 기준
각 타입별 "마지막 관련 날짜" 기준:
- SUBSCRIPTION: `subEndDate` (청약 마감일)
- LISTING: `listingDate`
- REFUND: `refundDate`

## 빠른 재개 방법
1. `git log --oneline -5` 로 현재 브랜치 상태 확인
2. IpoCard.tsx 상단 import 확인 — `IpoItem` 타입 쓰는지 검증
3. 문제 있으면 `git show af775a9:frontend/components/ipo/IpoCard.tsx` 로 복구
4. `next build` 실행하여 타입 오류 없는지 확인
