# Hooks

Next.js (App Router) 프론트엔드 프로젝트를 위한 Claude Code 훅.
스킬 자동 활성화 기능을 제공합니다.

---

## 훅이란?

훅은 Claude Code 워크플로우의 특정 시점에서 자동 실행되는 스크립트입니다:

| 이벤트               | 실행 시점                   | 이 프로젝트에서 사용       |
| -------------------- | --------------------------- | -------------------------- |
| **UserPromptSubmit** | 사용자가 메시지를 보낼 때   | ✅ 스킬 자동 활성화         |
| PostToolUse          | Claude가 도구를 실행한 후   | 사용 안 함                 |
| PreToolUse           | Claude가 도구를 실행하기 전 | 사용 안 함                 |
| Stop                 | Claude 응답이 끝날 때       | 사용 안 함                 |

---

## 파일 구조

```
hooks/
  skill-activation-prompt.sh   ← 스킬 자동 활성화 (진입점)
  skill-activation-prompt.ts   ← 스킬 자동 활성화 (매칭 로직)
  package.json                 ← pnpm 의존성 (tsx 실행에 필요)
  package-lock.json            ← 의존성 버전 잠금
  tsconfig.json                ← TypeScript 설정 (.ts 파일 실행용)
```

---

## 훅: skill-activation-prompt

**이벤트:** UserPromptSubmit (사용자가 메시지를 보낼 때마다)

**하는 일:** 사용자 프롬프트에서 키워드를 감지하고, 관련 스킬을 Claude에게 자동 제안

**파일 2개로 구성:**

- `skill-activation-prompt.sh` — bash 래퍼 (stdin을 .ts 파일에 전달)
- `skill-activation-prompt.ts` — 실제 매칭 로직 (키워드 + 정규식)

**동작 흐름:**

```
사용자: "로그인 폼 만들어줘"
  → .sh가 .ts 실행
  → .ts가 skill-rules.json 읽기
  → "로그인" 키워드 매칭 → authentication-flow 스킬 제안
  → "폼" 키워드 매칭 → frontend-component-guidelines 스킬 제안
  → Claude가 해당 스킬을 참고하여 답변
```

**의존 파일:** `.claude/skills/skill-rules.json` (트리거 규칙 정의)

---

## 설치 방법

### 1. 의존성 설치

```bash
cd .claude/hooks
pnpm install
```

### 2. 실행 권한 부여

```bash
chmod +x .claude/hooks/*.sh
```

### 3. settings.json 확인

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/skill-activation-prompt.sh"
          }
        ]
      }
    ]
  }
}
```

---

## 문제 해결

### 훅이 실행되지 않음

```bash
# 1. 실행 권한 확인
ls -la .claude/hooks/*.sh

# 2. settings.json에 등록되어 있는지 확인
cat .claude/settings.json | jq '.hooks'

# 3. tsx 설치 확인
cd .claude/hooks && npx tsx --version
```

### 스킬이 자동 활성화되지 않음

```bash
# skill-rules.json 유효성 확인
cat .claude/skills/skill-rules.json | jq .

# 키워드가 매칭되는지 수동 테스트
export CLAUDE_PROJECT_DIR="$(pwd)"
echo '{"prompt":"컴포넌트 만들어줘","session_id":"test","cwd":"/test","permission_mode":"acceptEdits","transcript_path":"/tmp/test"}' | \
  cd .claude/hooks && npx tsx skill-activation-prompt.ts
```
