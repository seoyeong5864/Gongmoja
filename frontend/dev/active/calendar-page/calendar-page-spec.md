# calendar-page 설계 명세서

최종 수정일: 2026-03-23
상태: 📝 작성 중

---

## 개요

> 공모주 월별 일정을 달력으로 보여주는 페이지.
> 달력에서 날짜 선택 시 해당 날짜의 공모주 카드 목록을 하단에 표시.
> 새 API 포맷(`/api/ipo/schedule/monthly`)을 기반으로 기존 IpoCard 계열 컴포넌트도 마이그레이션.

---

## 작업 범위

| 범위 | 내용 |
|------|------|
| **신규** | `app/(main)/calendar/` 페이지 + 달력 컴포넌트 |
| **마이그레이션** | `types/ipo.ts` + `IpoCard` + `SubscriptionDdayCard` + `IpoCardList` + 훅/API/목데이터 |

---

## 페이지 / 컴포넌트 구조

### 신규 생성

```
app/
  (main)/
    calendar/
      page.tsx          - Server Component (CalendarView 렌더링만)
      loading.tsx       - 달력 스켈레톤 UI
      error.tsx         - 에러 바운더리 ('use client' 필수)

components/
  calendar/
    CalendarView.tsx    - 'use client', 월/날짜 상태 관리 + 전체 레이아웃
    CalendarGrid.tsx    - 달력 그리드 (날짜별 일정 뱃지 표시)
    CalendarHeader.tsx  - "< 2026년 3월 >" 헤더 + 월 이동 버튼
```

### 수정 (마이그레이션)

```
types/
  ipo.ts                - IpoSchedule → IpoItem 로 전면 교체
  api.ts                - SpringApiResponse<T> 래퍼 타입 추가

components/ipo/
  IpoCard.tsx           - 새 IpoItem 타입 + 파생 필드 기반으로 수정
  SubscriptionDdayCard.tsx - 새 IpoItem 타입 기반으로 수정
  IpoCardList.tsx       - scheduleType 파생 로직 + 새 타입 적용

hooks/queries/
  useIpoQueries.ts      - useMonthlyIpo(year, month) 훅 추가, useWeeklyIpo 수정

lib/api/
  ipo.ts                - getMonthlyIpo(year, month) 함수 추가

lib/mocks/
  home.ts               - 새 IpoItem 포맷으로 목 데이터 전면 교체

lib/msw/
  handlers.ts           - /api/ipo/schedule/monthly 핸들러 추가
```

---

## Server / Client 컴포넌트 결정

| 컴포넌트 | 타입 | 이유 |
|----------|------|------|
| `calendar/page.tsx` | Server | 껍데기만, 데이터 없음 |
| `CalendarView.tsx` | Client | 선택 월 state, 선택 날짜 state |
| `CalendarGrid.tsx` | Client | 날짜 클릭 이벤트 |
| `CalendarHeader.tsx` | Client | 이전/다음 월 이동 버튼 |
| `IpoCardList.tsx` | Client (유지) | 필터 state |
| `IpoCard.tsx` | Client (유지) | Star 버튼 onClick |
| `SubscriptionDdayCard.tsx` | Client (유지) | Star 버튼 onClick |

---

## API 연동

| 메서드 | 엔드포인트 | 설명 | Query Params | 응답 타입 |
|--------|-----------|------|-------------|---------|
| GET | `/api/ipo/schedule/monthly` | 월별 공모주 일정 | `year`, `month` | `SpringApiResponse<IpoItem[]>` |

**응답 래퍼 구조:**
```json
{
  "isSuccess": true,
  "code": "200",
  "message": "OK",
  "result": [ ... ]
}
```

→ `apiClient.get<SpringApiResponse<IpoItem[]>>(...)` 호출 후 `.result` 추출

---

## 타입 정의

### `types/api.ts` 에 추가

```typescript
// 새 Spring 응답 래퍼 (기존 ApiResponse와 별개로 추가)
export interface SpringApiResponse<T> {
  isSuccess: boolean
  code: string
  message: string
  result: T
}
```

### `types/ipo.ts` 전면 교체

```typescript
export interface BrokerInfo {
  brokerName: string
  brokerAddress: string
  rateType: string   // "실시간 경쟁률" 등
  rate: number       // 경쟁률 (예: 243.50)
}

export interface IpoItem {
  ipoId: number
  companyName: string
  currentDate: string       // "2026-03-18T00:00:00" - 달력에서 표시될 날짜
  hopePriceMin: number      // 희망공모가 하한
  hopePriceMax: number      // 희망공모가 상한
  finalPrice: number | null // 확정공모가 (미확정 시 null)
  minSubQty: number         // 최소 청약 수량
  minMarginAmt: number      // 최소 증거금
  subStartDate: string      // 청약 시작일
  subEndDate: string        // 청약 종료일
  listingDate: string       // 상장일
  refundDate: string        // 환불일
  bookmarked: boolean
  brokers: BrokerInfo[]
}

// scheduleType은 API 필드 없음 → currentDate 비교로 클라이언트에서 파생
export type ScheduleType = 'SUBSCRIPTION' | 'LISTING' | 'REFUND'
export type FilterType = '전체' | '청약' | '상장' | '환불' | '즐겨찾기'
```

### `lib/utils/format.ts` 에 파생 함수 추가

```typescript
// currentDate 기준 scheduleType 파생
export function deriveScheduleType(item: IpoItem): ScheduleType {
  const cur = item.currentDate.slice(0, 10)
  if (cur === item.listingDate.slice(0, 10)) return 'LISTING'
  if (cur === item.refundDate.slice(0, 10)) return 'REFUND'
  return 'SUBSCRIPTION'
}

// 오늘 기준 D-day 계산
export function calcDday(dateStr: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}
```

---

## 상태 관리

- [x] TanStack Query `useQuery` — `useMonthlyIpo(year, month)`, 월 변경 시 재호출
- [x] `useState` — 선택 중인 월 (CalendarView)
- [x] `useState` — 선택 중인 날짜 (CalendarView, 기본값: 오늘)
- [x] `useState` — 카드 필터 탭 (IpoCardList 기존 패턴 유지)

---

## UI 컴포넌트

달력 영역:
- [x] 헤더: `"< 2026년 3월 >"` + 검색 아이콘 (`Button` variant ghost)
- [x] 범례: 청약(주황 `bg-amber-400`) · 환불(초록 `bg-green-500`) · 상장(파랑 `bg-blue-500`) 도트
- [x] 달력 그리드: 일~토 7컬럼, 이전/다음달 날짜 `text-gray-300`
- [x] 날짜 셀: 일정 있는 날 하단에 종목명 뱃지 (색상 = scheduleType)
- [x] 오늘 날짜 강조: 파란 원 배경

카드 영역:
- [x] 선택 날짜 헤더: `"3월 4일"` 텍스트
- [x] 필터 탭: 전체 / 청약 / 상장 / 환불 / 즐겨찾기 (home과 동일한 패턴)
- [x] 카드 목록: `IpoCard` / `SubscriptionDdayCard` 재사용, 스크롤
- [x] 빈 상태: "해당 날짜의 공모주 일정이 없습니다."
- [x] Shadcn: `Button`, `Badge`

---

## IpoCard 필드 매핑 (기존 → 신규)

| 기존 필드 | 새 필드 / 파생 방법 | 비고 |
|----------|-------------------|------|
| `stockId` | `ipoId` | |
| `stockName` | `companyName` | |
| `isFavorite` | `bookmarked` | |
| `dday` | `calcDday(item.currentDate)` | 파생 |
| `scheduleType` | `deriveScheduleType(item)` | 파생 |
| `offeringPrice` (string) | `finalPrice` → `"13,000원"` 포맷 | null이면 "미정" |
| `expectedOfferingPrice` | `hopePriceMin` + `hopePriceMax` → `"12,000 ~ 14,000원"` | |
| `minSubscriptionAmount` | `minMarginAmt` | |
| `minShares` | `minSubQty` | |
| `brokers: string[]` | `brokers.map(b => b.brokerName)` | |
| `competitionRate[].rate` | `brokers[].rate` | |
| `listingDate` | `listingDate` | ISO 포맷 변환 |
| `refundDate` | `refundDate` | ISO 포맷 변환 |
| `isSubscriptionDday` | `dday === 0 && type === 'SUBSCRIPTION'` | 파생 |
| `closingTime` | ❌ 없음 → 제거 | |
| `allotmentResult` | ❌ 없음 → 제거 | |
| `avgAllotment` | ❌ 없음 → 제거 | |

---

## 에러 처리

| 케이스 | 처리 방법 |
|--------|---------|
| API 401 | 로그인 페이지로 리다이렉트 |
| API 500 / 네트워크 오류 | `error.tsx` 표시 |
| 선택 날짜 일정 없음 | 빈 상태 텍스트 표시 |
| `finalPrice === null` | "미정" 표시 |

---

## 완료 기준

- [ ] 달력에서 이전달 / 이번달 / 다음달 이동 가능 (현재 달 기준 ±1)
- [ ] 오늘 날짜가 기본 선택
- [ ] 날짜 클릭 시 해당 날짜 카드 목록 하단 표시
- [ ] 달력 날짜 셀에 일정 뱃지 색상 표시
- [ ] 카드 필터 탭 (전체/청약/상장/환불/즐겨찾기) 동작
- [ ] 기존 home 페이지 카드가 새 타입으로 정상 동작
- [ ] `next build` 타입 에러 없음
- [ ] 이미지 디자인과 동일한 UI
