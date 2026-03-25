# FCM PWA 구현 설명

## 전체 흐름

```
앱 시작
  → FcmProvider (알림 권한 요청)
  → FCM 토큰 발급
  → 서버에 토큰 저장

알림 도착
  → 앱 켜짐: onMessage → Notification API
  → 앱 꺼짐: 서비스워커 → showNotification
```

---

## 라우팅 구조

```
/notifications          → 알림 목록 (헤더 종 아이콘 클릭 시)
/notifications/settings → 알림 설정 (목록 우측 ⚙ 아이콘 클릭 시)
```

---

## 파일별 설명

### `.env.local` — 환경변수

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_VAPID_KEY=...
```

Firebase Console에서 발급받은 값들을 채워야 한다.

- `NEXT_PUBLIC_` 접두사: 브라우저 번들에 포함되어 클라이언트에서 읽을 수 있음
- `VAPID_KEY`: 웹 푸시에서 서버 신원을 증명하는 키. Firebase Console → Cloud Messaging → 웹 푸시 인증서에서 발급

---

### `public/manifest.json` — PWA 매니페스트

```json
{
  "name": "공모주 알리미",
  "display": "standalone",
  "start_url": "/home",
  "theme_color": "#3b82f6",
  "icons": [...]
}
```

PWA로 설치될 때 사용하는 설정 파일이다.

- `display: "standalone"`: 설치하면 브라우저 UI 없이 네이티브 앱처럼 보임
- `start_url`: 홈 화면 아이콘 눌렀을 때 열리는 페이지
- `icons`: 홈 화면 아이콘 이미지 (실제 이미지를 `public/icons/` 에 넣어야 함)
- `layout.tsx`에서 `metadata.manifest: '/manifest.json'`으로 연결됨

---

### `app/firebase-messaging-sw.js/route.ts` — 동적 서비스워커

서비스워커 JS 파일을 Next.js API Route로 동적으로 제공한다.

```typescript
export async function GET() {
  const config = { apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, ... }

  const swContent = `
    importScripts('https://www.gstatic.com/.../firebase-app-compat.js')
    firebase.initializeApp(${JSON.stringify(config)})
    messaging.onBackgroundMessage((payload) => { ... })
  `

  return new Response(swContent, {
    headers: { 'Content-Type': 'application/javascript' }
  })
}
```

**왜 정적 파일(`public/firebase-messaging-sw.js`)로 안 만들었냐:**
서비스워커는 정적 JS 파일이라 `process.env`를 읽을 수 없다. API Route로 만들면 요청 시점에 환경변수를 읽어서 Firebase 설정을 코드에 주입해 JS 문자열로 응답한다. 브라우저 입장에서는 일반 JS 파일과 동일하게 받는다.

**서비스워커가 하는 일:**

```javascript
// 백그라운드 메시지 수신 (앱이 꺼져있을 때)
messaging.onBackgroundMessage((payload) => {
  self.registration.showNotification(title, { body, icon })
})

// 알림 클릭 시 딥링크 이동
self.addEventListener('notificationclick', (event) => {
  if (sourceType === 'IPO') url = '/ipo/' + sourceId
  clients.openWindow(url)
})
```

---

### `lib/firebase.ts` — Firebase 초기화

```typescript
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

export function getFirebaseMessaging(): Messaging | null {
  if (typeof window === 'undefined') return null
  return getMessaging(app)
}
```

- `getApps().length === 0` 체크: Next.js Hot Reload 시 Firebase 앱 중복 초기화 방지
- `typeof window === 'undefined'` 체크: Next.js는 서버(Node.js)에서도 실행되는데 Firebase Messaging은 브라우저 전용이므로 서버에서 호출 시 `null` 반환

---

### `types/notification.ts` — 타입 정의

```typescript
export type NotificationTypeCode =
  | 'IPO_ALL' | 'IPO_WATCHLIST' | 'IPO_SUB_DAY'
  | 'IPO_LIST_DAY_BEFORE' | 'IPO_LIST_30MIN_BEFORE'
  | 'COMMENT' | 'MENTION'

export interface NotificationSettings {
  ipoAll: boolean
  ipoWatchlist: boolean
  ipoSubscriptionDay: boolean
  ipoListingDayBefore: boolean
  ipoListing30minBefore: boolean
  comment: boolean
  mention: boolean
  updatedAt: string
}

export interface NotificationItem {
  notificationId: number
  typeCode: NotificationTypeCode
  title: string
  content: string
  sentAt: string
  isRead: boolean
  sourceType: string | null
  sourceId: number | null
  actorMemberId: number | null
}
```

Spring Boot 서버가 보내는 DTO 구조와 1:1로 매핑되는 TypeScript 타입이다.

---

### `lib/api/notification.ts` — API 함수

| 함수 | 메서드 | 엔드포인트 |
|------|--------|------------|
| `saveFcmToken` | POST | `/notification/fcm-token` |
| `getNotificationSettings` | GET | `/notifications/settings` |
| `updateNotificationSettings` | PATCH | `/notifications/settings` |
| `getNotifications` | GET | `/notifications` |
| `markNotificationRead` | POST | `/notification/{id}/read` |

모두 `apiBrowser` 사용 → 클라이언트에서 호출, 쿠키 자동 포함 (`credentials: 'include'`).
`SpringApiResponse<T>` 제네릭으로 래핑된 응답에서 `result` 필드만 추출해서 반환한다.

---

### `lib/query-keys.ts` — 캐시 키 추가

```typescript
export const notificationKeys = {
  all: ['notification'] as const,
  settings: () => [...notificationKeys.all, 'settings'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
}
```

팩토리 패턴으로 관리해서 `invalidateQueries` 호출 시 정확한 캐시 무효화가 된다.

---

### `hooks/queries/useNotificationQueries.ts` — React Query 훅

```typescript
// 알림 설정 조회
export function useNotificationSettings() {
  return useSuspenseQuery({
    queryKey: notificationKeys.settings(),
    queryFn: getNotificationSettings,
    staleTime: 1000 * 60 * 5,  // 5분 캐시
  })
}

// 알림 설정 수정
export function useUpdateNotificationSettings() {
  return useMutation({
    mutationFn: (data) => updateNotificationSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.settings() })
    },
  })
}

// 알림 목록 조회
export function useNotifications() {
  return useSuspenseQuery({
    queryKey: notificationKeys.list(),
    queryFn: getNotifications,
    staleTime: 1000 * 30,  // 30초 캐시
  })
}

// 알림 읽음 처리
export function useMarkNotificationRead() {
  return useMutation({
    mutationFn: (notificationId) => markNotificationRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.list() })
    },
  })
}
```

- `useSuspenseQuery`: 로딩 중엔 Suspense 폴백 표시, 컴포넌트에서 로딩 분기 처리 불필요
- `useMutation` + `onSuccess invalidate`: 변경 후 자동으로 최신 데이터 재조회

---

### `hooks/useFcm.ts` — FCM 토큰 등록 + 포그라운드 알림

```typescript
export function useFcm() {
  useEffect(() => {
    // 1. 알림 권한 요청 + 토큰 발급 + 서버 저장
    requestPermissionAndGetToken().then((token) => {
      if (token) saveFcmToken(token).catch(() => null)
    })

    // 2. 포그라운드 알림 수신
    const unsubscribe = onMessage(messaging, (payload) => {
      new Notification(title, { body })
    })

    return unsubscribe  // 컴포넌트 언마운트 시 구독 해제
  }, [])
}
```

**토큰 등록 흐름:**
```
Notification.requestPermission()        // 브라우저 알림 허용 팝업
  → serviceWorker.register(...)         // 서비스워커 등록
  → getToken(messaging, { vapidKey })   // FCM 토큰 발급
  → POST /notification/fcm-token        // 서버에 저장
```

**포그라운드 vs 백그라운드:**
- 앱이 켜져 있을 때: FCM 메시지가 `onMessage`로 수신됨. 이때 서비스워커는 자동으로 알림을 띄우지 않으므로 직접 `new Notification()`으로 표시
- 앱이 꺼져 있을 때: 서비스워커의 `onBackgroundMessage`가 처리

---

### `components/providers/FcmProvider.tsx` — FCM 프로바이더

```typescript
'use client'

export function FcmProvider({ children }) {
  useFcm()  // 훅 실행
  return <>{children}</>
}
```

`useFcm`은 브라우저 API를 사용하므로 `'use client'`가 필요하다. `layout.tsx`는 Server Component라 훅을 직접 쓸 수 없어서 별도 Client Component 래퍼로 분리했다.

**layout.tsx에서:**
```tsx
<QueryProvider>
  <MswProvider>
    <FcmProvider>{children}</FcmProvider>
  </MswProvider>
</QueryProvider>
```

앱 전체를 감싸므로 첫 렌더링 시 딱 한 번 FCM 초기화가 실행된다.

---

### `components/notifications/NotificationSettingsView.tsx` — 알림 설정 UI

**기존:** 로컬 `useState`로만 관리 (서버와 무관)

**변경 후:** 서버 API와 연결

```typescript
const { data: settings } = useNotificationSettings()  // 서버에서 조회
const { mutate: updateSettings, isPending } = useUpdateNotificationSettings()

const handleToggle = (key) => {
  updateSettings({ [key]: !settings[key] })  // 서버에 PATCH
}
```

**ipoAll / ipoWatchlist 처리:**
서버는 두 값이 독립적인 boolean이지만 UI는 라디오 버튼(둘 중 하나)이다.

```typescript
// 전체 선택 → { ipoAll: true, ipoWatchlist: false }
// 북마크 선택 → { ipoAll: false, ipoWatchlist: true }
const handleAlarmTargetChange = (target: AlarmTarget) => {
  if (target === 'all') updateSettings({ ipoAll: true, ipoWatchlist: false })
  else updateSettings({ ipoAll: false, ipoWatchlist: true })
}
```

`isPending` 동안 버튼 `disabled` 처리로 중복 클릭을 방지한다.

---

### `components/notifications/NotificationList.tsx` — 알림 목록 UI

```typescript
function NotificationRow({ item }) {
  const { mutate: markRead } = useMarkNotificationRead()

  const handleClick = () => {
    if (!item.isRead) markRead(item.notificationId)  // 읽음 처리
    if (item.sourceType === 'IPO') router.push(`/ipo/${item.sourceId}`)  // 딥링크
  }
}
```

- 읽지 않은 알림: 파란 배경 + 우측 파란 점
- 클릭 시: 읽음 처리 API 호출 + 관련 페이지로 이동 (IPO → IPO 상세)
- 우측 상단 ⚙ 아이콘 → `/notifications/settings` 이동
- 알림 없을 시 빈 상태 UI 표시

---

### `app/(detail)/notifications/page.tsx` — 알림 목록 페이지

```typescript
export default function NotificationsPage() {
  return (
    <Suspense>
      <NotificationList />
    </Suspense>
  )
}
```

### `app/(detail)/notifications/settings/page.tsx` — 알림 설정 페이지

```typescript
export default function NotificationSettingsPage() {
  return (
    <Suspense>
      <NotificationSettingsView />
    </Suspense>
  )
}
```

`<Suspense>`로 감싸서 `useSuspenseQuery`가 데이터 로딩 중에 폴백을 표시하게 한다.

---

## 전체 데이터 흐름 요약

```
앱 시작
  FcmProvider mount
  → useFcm 실행
  → 알림 권한 팝업 (브라우저)
  → 서비스워커 등록 (/firebase-messaging-sw.js)
  → FCM 토큰 발급
  → POST /notification/fcm-token

앱 켜진 상태에서 알림 수신
  Firebase SDK → onMessage → new Notification()

앱 꺼진 상태에서 알림 수신
  Firebase Cloud → 서비스워커 onBackgroundMessage → showNotification()

알림 클릭
  서비스워커 notificationclick → clients.openWindow(url)

헤더 종 아이콘 클릭
  /notifications → NotificationList
  → GET /notifications
  → 알림 클릭 → POST /notification/{id}/read → 딥링크 이동

⚙ 아이콘 클릭
  /notifications/settings → NotificationSettingsView
  → GET /notifications/settings
  → 토글 클릭 → PATCH /notifications/settings
```

---

## 설정 필수 사항

1. `.env.local`의 `NEXT_PUBLIC_FIREBASE_*` 값을 Firebase Console에서 실제 값으로 교체
2. `NEXT_PUBLIC_FIREBASE_VAPID_KEY` — Firebase Console → 프로젝트 설정 → Cloud Messaging → 웹 푸시 인증서에서 발급
3. `public/icons/icon-192x192.png`, `public/icons/icon-512x512.png` 아이콘 파일 추가
