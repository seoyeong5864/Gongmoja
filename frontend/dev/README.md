# Dev Docs Pattern

Claude Code 세션 간 프로젝트 컨텍스트를 유지하기 위한 문서 관리 방법론.

---

## 왜 필요한가?

Claude Code는 컨텍스트가 리셋되면 **이전 작업 내용을 전부 잊습니다.**

```
[Dev Docs 없이]
작업 중... → 컨텍스트 리셋 → "무슨 작업을 하고 있었나요?"
→ 처음부터 다시 설명 → 시간 낭비

[Dev Docs 있으면]
작업 중... → 컨텍스트 리셋 → Claude가 파일 3개를 읽음 → 즉시 이어서 작업
```

---

## 핵심 구조: 파일 3개

```
dev/active/[task-name]/
  ├── [task-name]-plan.md      # 전략 계획서 (뭘 왜 어떻게)
  ├── [task-name]-context.md   # 현재 상태 (어디까지 했는지)
  └── [task-name]-tasks.md     # 체크리스트 (뭐가 남았는지)
```

---

## 파일별 역할

### 1. plan.md — 전략 계획서

**역할:** 작업의 전체 그림. 왜 하는지, 어떻게 할 건지, 리스크는 뭔지.

**포함 내용:**

- 개요 요약
- 현재 상태 분석
- 구현 단계 (Phase별)
- 각 태스크의 인수 기준
- 리스크 평가
- 타임라인 추정

**예시:**

```markdown
# 로그인 페이지 - 구현 계획

## 개요 요약

Spring Boot JWT 인증과 연동하는 로그인 페이지 구현

## 구현 단계

### Phase 1: 기본 구조 (1시간)

- 1.1: 로그인 페이지 생성
  - 인수 기준: app/(auth)/login/page.tsx 생성, 정상 렌더링
- 1.2: 로그인 폼 컴포넌트
  - 인수 기준: 이메일/비밀번호 입력, Zod 유효성 검증

### Phase 2: API 연동 (2시간)

...
```

**업데이트 시점:** 범위가 바뀌거나 새 단계가 발견될 때

---

### 2. context.md — 현재 상태

**역할:** 컨텍스트 리셋 후 Claude가 가장 먼저 읽는 파일. 지금 어디까지 했는지, 왜 그렇게 결정했는지, 다음에 뭘 해야 하는지.

**포함 내용:**

- SESSION PROGRESS (완료/진행중/블로커)
- 주요 파일 목록과 역할
- 내린 결정사항과 이유
- Quick Resume 가이드

**예시:**

```markdown
# 로그인 페이지 - Context

## SESSION PROGRESS (2025-03-12)

### ✅ COMPLETED

- 로그인 페이지 생성 완료
- 로그인 폼 컴포넌트 구현 (Shadcn Form + Zod)

### 🟡 IN PROGRESS

- API Route 프록시에서 토큰 쿠키 저장 로직 작업 중
- 파일: app/api/auth/login/route.ts

### ⚠️ BLOCKERS

- refreshToken 갱신 주기 미정 (Spring 팀에 확인 필요)

## Key Files

- app/(auth)/login/page.tsx — 로그인 페이지 (Server Component)
- components/auth/login-form.tsx — 로그인 폼 (Client Component)
- app/api/auth/login/route.ts — Spring 프록시 (작업 중)

## Decisions

- NextAuth 사용하지 않기로 결정 (Spring이 인증 주체)
- httpOnly 쿠키로 토큰 저장 (localStorage 보안 취약)

## Quick Resume

1. 이 파일을 읽고
2. app/api/auth/login/route.ts에서 쿠키 저장 로직 이어서 구현
3. tasks 파일에서 남은 작업 확인
```

**업데이트 시점:** **가장 자주** — 중요한 결정, 완료, 발견 후마다

---

### 3. tasks.md — 체크리스트

**역할:** 전체 진행률을 한눈에 파악. 뭐가 끝났고 뭐가 남았는지.

**예시:**

```markdown
# 로그인 페이지 - Tasks

## Phase 1: 기본 구조 ✅ COMPLETE

- [x] 로그인 페이지 생성
- [x] 로그인 폼 컴포넌트
- [x] 라우트 그룹 (auth) 설정

## Phase 2: API 연동 🟡 IN PROGRESS

- [x] API Route 프록시 생성
- [ ] 토큰 쿠키 저장 (IN PROGRESS)
- [ ] 에러 응답 처리 (401, 403)

## Phase 3: 라우트 보호 ⏳ NOT STARTED

- [ ] middleware.ts 작성
- [ ] 미인증 → /login 리다이렉트
- [ ] 로그인 상태에서 /login 접근 시 /dashboard로

## Phase 4: 테스트 ⏳ NOT STARTED

- [ ] 로그인 성공 플로우
- [ ] 로그인 실패 에러 표시
- [ ] 토큰 만료 시 리다이렉트
```

**업데이트 시점:** 태스크를 완료하거나 새 태스크를 발견할 때마다

---

## 사용 기준

| 사용 O                    | 사용 X           |
| ------------------------- | ---------------- |
| 2시간 이상 걸리는 작업    | 간단한 버그 수정 |
| 여러 세션에 걸치는 작업   | 파일 하나만 수정 |
| 여러 파일이 관련된 기능   | 빠른 업데이트    |
| 신중한 계획이 필요한 작업 | 사소한 수정      |

---

## 워크플로우

### 작업 시작

```
/dev-docs 로그인 페이지 구현. Spring Boot JWT 인증 연동,
httpOnly 쿠키 토큰 저장, middleware.ts 라우트 보호,
Shadcn Form + Zod 유효성 검증 [...]
```

→ `dev/active/login-page/` 에 파일 3개 자동 생성

### 작업 중

- plan.md → 전체 전략 참고
- context.md → 자주 업데이트 (완료 표시, 결정사항 기록)
- tasks.md → 태스크 완료 시 체크

### 컨텍스트 한도 경고 시

```
/context-compaction
```

→ 파일 3개를 현재 상태로 업데이트

### 컨텍스트 리셋 후

Claude가 `dev/active/` 파일을 읽고 → 즉시 이어서 작업

---

## 디렉토리 구조

```
dev/
  README.md              ← 이 문서
  active/                ← 현재 진행 중인 작업
    login-page/
      login-page-plan.md
      login-page-context.md
      login-page-tasks.md
    dashboard/
      dashboard-plan.md
      dashboard-context.md
      dashboard-tasks.md
  archive/               ← 완료된 작업 보관 (선택)
    ...
```

---

## 모범 사례

### context.md를 자주 업데이트

```
❌ 나쁨: 세션 끝날 때만 업데이트
✅ 좋음: 중요한 작업을 완료할 때마다 업데이트
```

SESSION PROGRESS는 항상 현재 상태를 반영해야 합니다.

### tasks.md를 실행 가능하게 작성

```
❌ 나쁨: "인증 수정"
✅ 좋음: "middleware.ts에서 토큰 검증 로직 구현 (인수 기준: 미인증 시 /login 리다이렉트)"
```

구체적인 파일명, 인수 기준, 의존성을 포함하세요.

### 완료된 작업은 archive로 이동

작업이 끝나면 `active/`에서 `archive/`로 옮겨 정리:

```bash
mv dev/active/login-page dev/archive/login-page
```
