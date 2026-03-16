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
# [task-name] Design Spec
Last Updated: [today's date]
Status: 📝 In Progress

---

## Overview

> Describe what you are building in one line

---

## Page / Component Structure

> List of files to create and their roles

```
app/
  (main)/
    [feature]/
      page.tsx          - [describe role]
      loading.tsx       - [describe role]
      error.tsx         - [describe role]

components/
  [feature]/
    [ComponentName].tsx - [describe role]
```

---

## Server / Client Component Decision

| Component | Type | Reason |
|-----------|------|--------|
| page.tsx | Server | Data fetching only |
| [ComponentName] | Client | Has onClick handler |

---

## API Integration

> List of Spring API endpoints to call

| Method | Endpoint | Description | Request Type | Response Type |
|--------|----------|-------------|-------------|--------------|
| GET | /api/[path] | [description] | - | [TypeName] |
| POST | /api/[path] | [description] | [TypeName] | [TypeName] |

---

## Type Definitions

> Types to add in the types/ folder

```typescript
// types/[domain].ts

interface [TypeName] {
  id: number
  // add fields
}
```

---

## State Management

> What data is managed and where

- [ ] Direct fetch in Server Component
- [ ] TanStack Query useQuery (for interactive cases)
- [ ] TanStack Query useMutation (for data mutations)

---

## UI Components

> Shadcn components to use and layout description

- [ ] Card
- [ ] Table
- [ ] Dialog
- [ ] Form
- [ ] Button
- [ ] [other]

---

## Error Handling

> Error cases to handle

| Case | Handling |
|------|----------|
| API 401 | Redirect to login |
| API 404 | Show not-found.tsx |
| Network error | Show error.tsx |

---

## Acceptance Criteria

> What defines this feature as complete

- [ ]
- [ ]
- [ ]
```

---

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
> Files created/modified during implementation (fill in as you go)

## Decisions
> Decisions made during implementation (fill in as you go)

## Quick Resume
1. Read [task-name]-spec.md
2. Check [task-name]-tasks.md for remaining work
3. Continue implementation
```

---

#### `[task-name]-tasks.md`

```markdown
# [task-name] Tasks
Last Updated: [today's date]

> Fill in this checklist after completing spec.md and before starting implementation.

## Phase 1: Foundation ⏳ NOT STARTED
- [ ]

## Phase 2: Core Features ⏳ NOT STARTED
- [ ]

## Phase 3: Error Handling ⏳ NOT STARTED
- [ ]

## Phase 4: Verification ⏳ NOT STARTED
- [ ] next build passes
- [ ] Main flows working correctly
```

---

### Step 3: Notify user

After creating files, output the following:

```
✅ Design template created: dev/active/[task-name]/

📝 Next steps:
1. Open [task-name]-spec.md and fill in your design
2. When done, type: "review [task-name]-spec.md"
   → Claude will review your design before implementation starts
```

---

### When user says "review [task-name]-spec.md"

Read the spec file and perform a design review:

**1. Check for completeness**
- Are all required files listed?
- Is Server/Client Component decision made for each component?
- Are all API endpoints defined with request/response types?
- Are TypeScript types defined?
- Are error cases covered?
- Are acceptance criteria clear?

**2. Check for issues**
- Any unnecessary `'use client'` usage?
- Any direct fetch/axios instead of apiClient?
- Any missing loading.tsx or error.tsx?
- Any type safety concerns (missing types, potential `any`)?
- Any API design issues (wrong method, missing fields)?

**3. Output review results in this format:**

```
📋 Design Review: [task-name]-spec.md

✅ Looks Good:
- [items that are well-designed]

⚠️ Issues Found:
- [issue]: [explanation and suggested fix]

💡 Suggestions:
- [optional improvements]

❓ Questions:
- [anything unclear that needs clarification]
```

**4. Ask for confirmation:**

```
Please address the issues above, or type "start implementation" if everything looks good.
```

**Do NOT write any code before receiving "start implementation".**

---

### After receiving "start implementation"

1. Follow all rules in CLAUDE.md
2. Implement exactly as specified in spec.md
3. Check off tasks.md as you go
4. Update context.md after each phase
