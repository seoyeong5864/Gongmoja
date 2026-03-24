---
description: Generate a blank design template to fill in manually. Claude reviews your design before implementation starts.
argument-hint: Feature name (e.g., "dashboard", "login-page", "user-profile")
---

Follow the instructions below precisely.

## Instructions

### Step 1: Determine task-name

Convert `$ARGUMENTS` to task-name format (lowercase + hyphens).
Example: "user profile" → "user-profile"

---

### Step 2: Create blank template files

Create the directory `dev/active/[task-name]/` and generate the following 3 files.
**Do NOT fill in the content. Generate as blank templates exactly as shown.**

---

#### `[task-name]-spec.md`

```markdown
# [task-name] 설계 명세서
최종 수정일: [today's date]
상태: 📝 작성 중

---

## 개요

> 한 줄로 무엇을 만드는지 설명하세요

---

## 페이지 / 컴포넌트 구조

> 생성할 파일 목록과 각 역할

```
app/
  (main)/
    [feature]/
      page.tsx          - [역할 설명]
      loading.tsx       - [역할 설명]
      error.tsx         - [역할 설명]

components/
  [feature]/
    [ComponentName].tsx - [역할 설명]
```

---

## Server / Client 컴포넌트 결정

| 컴포넌트 | 타입 | 이유 |
|----------|------|------|
| page.tsx | Server | 데이터 페칭만 담당 |
| [ComponentName] | Client | onClick 핸들러 있음 |

---

## API 연동

> 호출할 Spring API 엔드포인트 목록

| 메서드 | 엔드포인트 | 설명 | 요청 타입 | 응답 타입 |
|--------|-----------|------|----------|---------|
| GET | /api/[path] | [설명] | - | [TypeName] |
| POST | /api/[path] | [설명] | [TypeName] | [TypeName] |

---

## 타입 정의

> types/ 폴더에 추가할 타입

```typescript
// types/[domain].ts

interface [TypeName] {
  id: number
  // 필드 추가
}
```

---

## 상태 관리

> 어떤 데이터를 어디서 관리하는지

- [ ] Server Component에서 직접 fetch
- [ ] TanStack Query useQuery (인터랙티브한 경우)
- [ ] TanStack Query useMutation (데이터 변경)

---

## UI 컴포넌트

> 사용할 Shadcn 컴포넌트와 레이아웃 설명

- [ ] Card
- [ ] Table
- [ ] Dialog
- [ ] Form
- [ ] Button
- [ ] [기타]

---

## 에러 처리

> 처리해야 할 에러 케이스

| 케이스 | 처리 방법 |
|--------|---------|
| API 401 | 로그인 페이지로 리다이렉트 |
| API 404 | not-found.tsx 표시 |
| 네트워크 오류 | error.tsx 표시 |

---

## 완료 기준

> 이 기능이 완성됐다고 볼 수 있는 기준

- [ ]
- [ ]
- [ ]
```

---

#### `[task-name]-context.md`

```markdown
# [task-name] 진행 상황
최종 수정일: [today's date]

## 세션 진행 상황

### ✅ 완료
- 없음

### 🟡 진행 중
- 없음

### ⚠️ 블로커
- 없음

## 주요 파일
> 구현 중 생성/수정한 파일 (진행하면서 채워주세요)

## 결정 사항
> 구현 중 내린 결정들 (진행하면서 채워주세요)

## 빠른 재개 방법
1. [task-name]-spec.md 읽기
2. [task-name]-tasks.md에서 남은 작업 확인
3. 구현 이어서 진행
```

---

#### `[task-name]-tasks.md`

```markdown
# [task-name] 작업 목록
최종 수정일: [today's date]

> spec.md 작성 완료 후, 구현 시작 전에 이 체크리스트를 채워주세요.

## Phase 1: 기반 작업 ⏳ 시작 전
- [ ]

## Phase 2: 핵심 기능 ⏳ 시작 전
- [ ]

## Phase 3: 에러 처리 ⏳ 시작 전
- [ ]

## Phase 4: 검증 ⏳ 시작 전
- [ ] next build 통과
- [ ] 주요 흐름 정상 동작 확인
```

---

### Step 3: Notify user

After creating files, output the following:

```
✅ 설계 템플릿 생성 완료: dev/active/[task-name]/

📝 다음 단계:
1. [task-name]-spec.md 파일을 열어서 설계 내용을 채워주세요
2. 작성이 완료되면 입력: "review [task-name]-spec.md"
   → Claude가 구현 시작 전에 설계를 검토해드립니다
```

---

### "review [task-name]-spec.md" 라고 하면

spec 파일을 읽고 설계 리뷰를 수행하세요:

**1. 완성도 확인**
- 필요한 파일이 모두 나열되어 있는가?
- 각 컴포넌트의 Server/Client 결정이 되어 있는가?
- 모든 API 엔드포인트에 요청/응답 타입이 정의되어 있는가?
- TypeScript 타입이 정의되어 있는가?
- 에러 케이스가 커버되어 있는가?
- 완료 기준이 명확한가?

**2. 문제점 확인**
- 불필요한 `'use client'` 사용은 없는가?
- apiClient 대신 직접 fetch/axios 호출은 없는가?
- loading.tsx 또는 error.tsx가 누락되지 않았는가?
- 타입 안전성 우려 사항(누락된 타입, 잠재적 `any`)은 없는가?
- API 설계 문제(잘못된 메서드, 누락된 필드)는 없는가?

**3. 리뷰 결과를 아래 형식으로 출력:**

```
📋 설계 리뷰: [task-name]-spec.md

✅ 잘 된 점:
- [잘 설계된 항목들]

⚠️ 발견된 문제:
- [문제]: [설명 및 수정 제안]

💡 개선 제안:
- [선택적 개선 사항]

❓ 확인 필요:
- [명확하지 않아 확인이 필요한 사항]
```

**4. 확인 요청:**

```
위 문제들을 수정하거나, 모두 괜찮으면 "start implementation" 이라고 입력해주세요.
```

**"start implementation" 을 받기 전까지 코드를 작성하지 마세요.**

---

### "start implementation" 을 받으면

1. CLAUDE.md의 모든 규칙을 따르세요
2. spec.md에 명시된 대로 정확히 구현하세요
3. 진행하면서 tasks.md의 항목을 체크하세요
4. 각 단계 완료 후 context.md를 업데이트하세요
