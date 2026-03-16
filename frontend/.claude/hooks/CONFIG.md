# Hooks Configuration Guide

훅 설정 및 커스터마이징 가이드.

---

## settings.json 설정

`.claude/settings.json`에 훅이 등록되어 있습니다:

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

**각 항목 설명:**

| 항목                  | 의미                                                 |
| --------------------- | ---------------------------------------------------- |
| `UserPromptSubmit`    | 사용자가 메시지를 보낼 때 실행할 훅 목록             |
| `type: "command"`     | 외부 스크립트를 실행하는 방식                        |
| `command`             | 실행할 스크립트 경로                                 |
| `$CLAUDE_PROJECT_DIR` | Claude Code가 자동으로 프로젝트 루트 경로로 치환     |

---

## skill-activation-prompt 커스터마이징

이 훅 자체는 수정할 필요가 없습니다. **커스터마이징은 `skill-rules.json`에서 합니다.**

**skill-rules.json 위치:** `.claude/skills/skill-rules.json`

**트리거 규칙 구조:**

```json
{
  "skill-name": {
    "type": "domain | guardrail",
    "enforcement": "suggest | warn | block",
    "priority": "critical | high | medium | low",
    "promptTriggers": {
      "keywords": ["keyword1", "keyword2"],
      "intentPatterns": ["regex.*pattern"]
    }
  }
}
```

| 필드             | 의미                     | 값                                              |
| ---------------- | ------------------------ | ----------------------------------------------- |
| `type`           | 스킬 유형                | `domain` = 도메인 지식, `guardrail` = 가드레일  |
| `enforcement`    | 강제 수준                | `suggest` = 제안, `warn` = 경고, `block` = 차단 |
| `priority`       | 우선순위                 | `critical` > `high` > `medium` > `low`          |
| `keywords`       | 프롬프트에 포함되면 매칭 | 소문자로 비교됨                                 |
| `intentPatterns` | 정규식으로 의도 매칭     | 대소문자 무시 (`i` 플래그)                      |

**키워드 추가 예시:**

```json
"keywords": ["결제", "payment", "주문", "order", "checkout"]
```

**정규식 패턴 예시:**

```json
"intentPatterns": [
  "(만들|생성|추가).*?(페이지|컴포넌트)",
  "(create|add|build).*?(page|component)"
]
```

---

## 디버깅

```bash
# skill-activation-prompt 수동 테스트
export CLAUDE_PROJECT_DIR="$(pwd)"
echo '{"prompt":"컴포넌트 만들어줘","session_id":"test","cwd":"/test","permission_mode":"acceptEdits","transcript_path":"/tmp/test"}' | \
  cd .claude/hooks && npx tsx skill-activation-prompt.ts
```

---

## 선택적 확장: Stop 훅

작업 완료 시 자동으로 TypeScript 검사를 하고 싶다면 Stop 훅을 추가할 수 있습니다.

**tsc-check.sh 예시:**

```bash
#!/bin/bash
set -e

output=$(cd "$CLAUDE_PROJECT_DIR" && npx tsc --noEmit 2>&1) || {
    echo "" >&2
    echo "## TypeScript Errors Found" >&2
    echo "$output" >&2
    echo "" >&2
    echo "Please fix these errors." >&2
    exit 2
}

exit 0
```

**settings.json에 추가:**

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "$CLAUDE_PROJECT_DIR/.claude/hooks/tsc-check.sh"
          }
        ]
      }
    ]
  }
}
```

**주의:** Stop 훅은 잘못 설정하면 Claude Code가 매번 멈출 수 있으니 수동 테스트 후 추가하세요.

---

## 환경 변수

| 변수                 | 의미               | 설정 위치               |
| -------------------- | ------------------ | ----------------------- |
| `CLAUDE_PROJECT_DIR` | 프로젝트 루트 경로 | Claude Code가 자동 설정 |

별도로 설정할 환경 변수는 없습니다.
