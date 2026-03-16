# Skills

Production-tested skills for Next.js (App Router) + Spring Boot projects.

---

## What Are Skills?

Skills are modular knowledge bases that Claude loads when needed. They provide:
- Domain-specific guidelines
- Best practices
- Code examples
- Anti-patterns to avoid

**Problem:** Skills don't activate automatically by default.

**Solution:** This project includes the hooks + configuration to make them activate.

---

## Available Skills

### skill-developer (Meta-Skill)
**Purpose:** Creating and managing Claude Code skills

**Files:** 7 resource files

**Use when:**
- Creating new skills
- Understanding skill structure
- Working with skill-rules.json
- Debugging skill activation

**Customization:** ✅ None - copy as-is

**[View Skill →](skill-developer/)**

---

### frontend-dev-guidelines
**Purpose:** Next.js (App Router) + Shadcn/ui + Tailwind CSS development patterns

**Files:** SKILL.md + 10 resource files

**Covers:**
- Next.js App Router conventions (page, layout, loading, error)
- Server/Client Component boundary management
- Shadcn/ui + Tailwind CSS styling
- Data fetching (Server Component fetch + TanStack Query)
- Spring Boot API integration patterns
- Authentication flow (JWT, httpOnly cookies, middleware)
- Performance optimization (next/image, next/link, bundle)
- TypeScript best practices

**Use when:**
- Creating React components
- Setting up pages/layouts
- Integrating with Spring API
- Styling with Shadcn/Tailwind

**Customization:** ⚠️ Update `pathPatterns` to match your project structure

**[View Skill →](frontend-dev-guidelines/)**

---

## How to Add a Skill to Your Project

### Quick Integration

**Step 1: Copy the skill directory**
```bash
cp -r .claude/skills/frontend-dev-guidelines your-project/.claude/skills/
```

**Step 2: Update skill-rules.json**
```bash
cp .claude/skills/skill-rules.json your-project/.claude/skills/
```

Customize `pathPatterns` for your project:
```json
{
  "skills": {
    "frontend-dev-guidelines": {
      "fileTriggers": {
        "pathPatterns": [
          "app/**/*.tsx",
          "components/**/*.tsx"
        ]
      }
    }
  }
}
```

**Step 3: Test**
- Edit a relevant file and the skill should activate automatically

---

## skill-rules.json Configuration

### What It Does

Defines when skills should activate based on:
- **Keywords** in user prompts ("component", "page", "API")
- **Intent patterns** (regex matching user intent)
- **File path patterns** (editing specific files)
- **Content patterns** (code contains specific patterns)

### Enforcement Levels

- **suggest**: Skill suggestion appears, doesn't block
- **warn**: Shows warning, allows proceeding
- **block**: Must use skill before proceeding (guardrail)

---

## Creating Your Own Skills

See the **skill-developer** skill for a complete guide on:
- Skill YAML frontmatter structure
- Resource file organization
- Trigger pattern design
- Testing skill activation

**Quick template:**
```markdown
---
name: my-skill
description: What this skill does
---

# Skill Title

## Purpose
[Why this skill exists]

## When to Use This Skill
[Auto-activation scenarios]

## Quick Reference
[Key patterns and examples]

## Resource Files
- [topic-1.md](resources/topic-1.md)
- [topic-2.md](resources/topic-2.md)
```

---

## Troubleshooting

### Skill isn't activating

**Check:**
1. Is skill directory in `.claude/skills/`?
2. Is skill listed in `skill-rules.json`?
3. Do `pathPatterns` match your files?
4. Are hooks installed and working?

**Debug:**
```bash
ls -la .claude/skills/
cat .claude/skills/skill-rules.json | jq .
ls -la .claude/hooks/*.sh
```
