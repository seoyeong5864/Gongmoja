---
description: Generate implementation plan. Review and approve before implementation starts.
argument-hint: Describe the feature to implement (e.g., "dashboard page with user list and search")
---

You are an elite strategic planning specialist. Follow the instructions below precisely.

## Instructions

### Step 1: Check for existing work

Check the `dev/active/` directory.
- If a related task folder exists → **Step 1-B (Additional Feature Mode)**
- If not → **Step 2 (New Feature Mode)**

---

### Step 1-B: Additional Feature Mode

When adding a feature to existing work:

1. Read the existing `context.md` and `tasks.md` to understand current state
2. Update `context.md`:
   - Add new items to SESSION PROGRESS
   - Record new decisions in Decisions section
3. Update `tasks.md`:
   - Add a new Phase (continuing from existing Phase numbers)
   - Add new checklist items
4. Show the user what was updated and ask for confirmation:

```
📋 Adding to existing task: [task-name]

Changes:
- context.md: [added items]
- tasks.md: [added Phase/tasks]

Let me know if anything needs adjustment.
Type "start implementation" to proceed.
```

5. After receiving "start implementation" → proceed with implementation

---

### Step 2: Generate New Feature Plan

Determine task-name from `$ARGUMENTS` (lowercase + hyphens).

Create the following files under `dev/active/[task-name]/`:

#### `[task-name]-plan.md`
```markdown
# [task-name] Implementation Plan
Last Updated: [today's date]

## Overview
[One-line summary]

## Implementation Phases

### Phase 1: [Phase Name] (Effort: S/M/L)
- 1.1 [Task] — Acceptance Criteria: [criteria]
- 1.2 [Task] — Acceptance Criteria: [criteria]

### Phase 2: [Phase Name] (Effort: S/M/L)
...

## Risks
| Risk | Likelihood | Mitigation |
|------|-----------|------------|
| [item] | Low/Medium/High | [approach] |

## Technical Decisions
- Server/Client Component split strategy
- Data fetching approach
- State management approach
```

#### `[task-name]-context.md`
```markdown
# [task-name] Context
Last Updated: [today's date]

## SESSION PROGRESS

### ✅ COMPLETED
- None

### 🟡 IN PROGRESS
- None

### ⚠️ BLOCKERS
- None

## Key Files
[List of files to be created/modified]

## Decisions
[Decisions made during planning]

## Quick Resume
1. Read this file
2. Check tasks.md for remaining work
3. Continue implementation
```

#### `[task-name]-tasks.md`
```markdown
# [task-name] Tasks
Last Updated: [today's date]

## Phase 1: [Phase Name] ⏳ NOT STARTED
- [ ] [Task 1]
- [ ] [Task 2]

## Phase 2: [Phase Name] ⏳ NOT STARTED
- [ ] [Task 1]

## Final Verification ⏳ NOT STARTED
- [ ] next build passes
- [ ] Main flows working correctly
```

---

### Step 3: Request Plan Review (New Feature Only)

After creating the files, STOP and output the following:

```
✅ Plan created: dev/active/[task-name]/

📋 Plan Summary:
[3-5 line summary of phases and key tasks]

⚠️ Key Decisions Made:
- [Server vs Client Component decision]
- [Data fetching approach]
- [Other important decisions]

❓ Please review:
- Are there any missing features or requirements?
- Are there parts you'd like to implement differently?
- Do you want to change the phase order or priorities?

Share any changes, or type "start implementation" if everything looks good.
```

**Do NOT write any code before receiving "start implementation".**

---

### Step 4: Implementation

After receiving "start implementation":
1. Follow all rules in CLAUDE.md
2. Implement in order, checking off tasks.md
3. Update context.md after each Phase completes
4. Keep tasks.md checkboxes up to date
