# CLAUDE.md

이 프로젝트는 **Next.js (App Router) + Spring Boot API** 구조입니다.
모든 작업에 아래 규칙을 항상 따르세요.

---

## 핵심 규칙

- **Server Component 기본** — `'use client'`는 hooks/이벤트핸들러/브라우저 API 필요할 때만
- **API는 `apiClient` 사용** — 컴포넌트에서 직접 `fetch`/`axios` 호출 금지
- **스타일은 Shadcn/ui + Tailwind** — 인라인 `style` 속성 금지
- **TypeScript strict** — `any` 금지, Spring DTO와 타입 일치
- **임포트는 `@/` 절대경로** — 상대경로(`../`) 금지
- **로딩은 `loading.tsx` 또는 `<Suspense>`** — 얼리 리턴 로딩 패턴 금지
- **에러는 `error.tsx`** — 에러 바운더리를 적절한 위치에 배치
- **`next/image`, `next/link`** — 일반 `<img>`, `<a>` 태그 금지
- **유틸 함수는 `lib/utils/`로 분리** — 컴포넌트 내 재사용 가능한 순수 함수(포맷팅, 계산, 변환 등)는 컴포넌트 파일에 두지 말고 `lib/utils/` 또는 `utils/`에 분리

---

## 상세 가이드

규칙의 상세 내용이나 예시가 필요하면 아래 파일을 참고하세요.

| 필요한 상황 | 참고 파일 |
|------------|-----------|
| 전체 개요 | `.claude/skills/frontend-dev-guidelines/SKILL.md` |
| 페이지/라우트 생성 | `.claude/skills/frontend-dev-guidelines/resources/routing-guide.md` |
| Server/Client 컴포넌트 | `.claude/skills/frontend-dev-guidelines/resources/component-patterns.md` |
| 데이터 페칭 | `.claude/skills/frontend-dev-guidelines/resources/data-fetching.md` |
| 스타일링 | `.claude/skills/frontend-dev-guidelines/resources/styling-guide.md` |
| 파일/폴더 구조 | `.claude/skills/frontend-dev-guidelines/resources/file-organization.md` |
| 인증 흐름 | `.claude/skills/frontend-dev-guidelines/resources/authentication.md` |
| Spring API 연동 | `.claude/skills/frontend-dev-guidelines/resources/api-integration.md` |
| 로딩/에러 처리 | `.claude/skills/frontend-dev-guidelines/resources/loading-and-error-states.md` |
| 성능 최적화 | `.claude/skills/frontend-dev-guidelines/resources/performance.md` |
| TypeScript 기준 | `.claude/skills/frontend-dev-guidelines/resources/typescript-standards.md` |
