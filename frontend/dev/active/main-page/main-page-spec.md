# main-page 설계 명세서

마지막 수정: 2026-03-18
상태: 📝 작성 중

---

## 개요

> 공모주에 대한 관리 할 수 있는 메인페이지

- 맨위 화면에서는 나의 포트폴리오를 간단하게 확인할 수 있음 (로그인한 경우에만 표시)
  - 총수익
  - 누적 수익률
  - 총 참여 횟수
  - 승률

- 이번주 청약, 환불, 상장에 대한 공모주들을 카드형태로 볼 수 있음
  - 전체, 청약, 상장, 환불, 즐겨찾기로 필터를 걸어서볼 수 있음
  - 즐겨찾기 필터는 로그인한 경우에만 표시
  - 필터는 각각마다 요청을 보내는 것이 아닌 한번에 보내서 프론트에서 필터링으로 구현
  - 카드를 클릭하면 상세정보 페이지로 이동

- 상장 카드
  - 상장 d-day
  - 회사
  - 상장일
  - 확정 공모가
  - 증권사별 경쟁률
  - 증권사들

- 환불 카드
  - 환불 d-day
  - 회사
  - 환불일
  - 배정 결과
  - 증권사들

- 청약 카드 (청약 기간 중(d-day) vs 청약 전)
  청약 기간 중인 경우 (청약 시작일 ~ 마감일)
  - 청약 d-day
  - 회사
  - 확정 공모가
  - 최소 청약금
  - 청약마감 시간
  - 증권사별 경쟁률
  - 증권사들

  청약 기간이 아닌 경우
  - 청약 d-day
  - 회사
  - 희망 공모가
  - 예상 최소 청약금 (서버에서 주는 값에 따라 "예상" 표시 여부 결정)
  - 증권사별 경쟁률

---

## 화면 설계

![카드 컴포넌트 - 환불/청약/상장 카드 디자인](./home_component.png.png)
![로그인 상태 홈 - 상단 포트폴리오 섹션 표시](./login_home.png.png)
![비로그인 상태 홈 - 포트폴리오 섹션 미표시](./not_login.png.png)

---

## 페이지 / 컴포넌트 구조

```
app/
  (main)/
    home/
      page.tsx          - 이번주 공모주 카드 목록 + 포트폴리오 요약 (Server Component)
      loading.tsx       - 페이지 로딩 스켈레톤
      error.tsx         - API 오류 시 에러 화면

components/
  portfolio/
    MyPortfolio.tsx     - 나의 성과 요약 (총수익, 누적수익률, 총 참여횟수, 승률) - 클릭 시 포트폴리오 페이지 이동
  ipo/
    IpoCard.tsx         - 공통 카드 컴포넌트 (scheduleType props로 분기, 청약 d-day만 예외 처리)
    SubscriptionDdayCard.tsx - 청약 d-day 전용 카드 (필드가 달라서 별도 컴포넌트)
    IpoCardList.tsx      - 카드 목록 + 필터 탭 레이아웃
```

---

## Server / Client 컴포넌트 결정

| 컴포넌트 | 타입 | 이유 |
|----------|------|------|
| home/page.tsx | Server | 초기 데이터 페칭 |
| MyPortfolio.tsx | Client | 클릭 시 포트폴리오 페이지로 이동 (useRouter) |
| IpoCardList.tsx | Client | 필터 탭 상태 관리 (useState) |
| IpoCard.tsx | Server | 표시만 |
| SubscriptionDdayCard.tsx | Server | 표시만 |

---

## API 연동

| 메서드 | 엔드포인트 | 설명 | 요청 타입 | 응답 타입 |
|--------|-----------|------|----------|----------|
| GET | /api/portfolio/report | 나의 전체 성과 조회 (로그인 필요) | - | PortfolioReport |
| GET | /api/ipo/weekly | 이번주 공모주 일정 전체 조회 | - | IpoSchedule[] |

주간 공모주 응답 예시:
```json
[
  {
    "stockId": 501,
    "stockName": "공모테크",
    "date": "2026-03-16",
    "scheduleType": "SUBSCRIPTION_START",
    "offeringPrice": "25,000원"
  }
]
```

---

## 타입 정의

```typescript
// types/portfolio.ts

interface PortfolioReport {
  totalProfit: number        // 총수익 (원)
  cumulativeReturn: number   // 누적 수익률 (%)
  totalParticipation: number // 총 참여 횟수
  winRate: number            // 승률 (%)
}

// types/ipo.ts

type ScheduleType =
  | 'SUBSCRIPTION_START'  // 청약 시작
  | 'SUBSCRIPTION_END'    // 청약 마감
  | 'LISTING'             // 상장
  | 'REFUND'              // 환불

interface IpoSchedule {
  stockId: number
  stockName: string
  date: string             // ISO 날짜 (YYYY-MM-DD)
  scheduleType: ScheduleType
  offeringPrice?: string   // 확정 공모가 (상장/청약d-day)
  expectedOfferingPrice?: string // 희망 공모가 (청약 전)
  isExpected?: boolean     // 예상 최소 청약금 여부
  minSubscriptionAmount?: number
  closingTime?: string     // 청약 마감 시간 (d-day 전용)
  brokers?: Broker[]
  competitionRate?: BrokerCompetition[]
  allotmentResult?: string // 배정 결과 (환불 전용)
  isFavorite?: boolean     // 즐겨찾기 여부
}

interface Broker {
  name: string
  logoUrl?: string
}

interface BrokerCompetition {
  brokerName: string
  rate: number
}
```

---

## 상태 관리

- `IpoCardList` 내부: 선택된 필터 탭 (`useState`) — 전체/청약/상장/환불/즐겨찾기
- 주간 공모주 데이터: TanStack Query `useQuery`, `staleTime: 1일` (하루 단위 갱신)
- 포트폴리오 데이터: TanStack Query `useQuery`, `staleTime: 1주` (청약 결과 반영 주기)
- 로그인 여부에 따라 포트폴리오 API 호출 스킵 (`enabled: isLoggedIn`)

---

## UI 컴포넌트

- `Card` — 각 공모주 카드 래퍼
- `Tabs` — 필터 탭 (전체 / 청약 / 상장 / 환불 / 즐겨찾기)
- `Badge` — d-day 표시, 증권사 태그
- `Skeleton` — loading.tsx 스켈레톤

---

## 에러 처리

| 케이스 | 처리 방법 |
|--------|----------|
| API 401 | 로그인 페이지로 리다이렉트 |
| API 404 | not-found.tsx 표시 |
| 네트워크 오류 | error.tsx 표시 |
| 포트폴리오 API 실패 | 섹션만 숨김 (카드 목록은 정상 표시) |
| 주간 데이터 없음 | "이번주 공모주 일정이 없습니다" 빈 상태 표시 |

---

## 완료 기준

- [ ] `/home` 경로 접근 시 페이지 정상 렌더링
- [ ] 로그인 상태: 상단 포트폴리오 섹션 표시
- [ ] 비로그인 상태: 포트폴리오 섹션 미표시, 즐겨찾기 필터 탭 미표시
- [ ] 전체/청약/상장/환불 필터 탭 동작
- [ ] 청약 카드: 청약 기간 중 vs 청약 전 다른 필드 표시
- [ ] 카드 클릭 시 상세 페이지 이동
- [ ] 로딩 중 스켈레톤 표시
- [ ] next build 통과
