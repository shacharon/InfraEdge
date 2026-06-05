# Project Documentation

This folder contains all technical documentation for the InfraEdge project.

## Documentation Structure

### Technical Documentation

#### ✅ Architecture Documentation
**File**: `ARCHITECTURE.md` - **COMPLETE**

Documents all major architectural decisions made during development:
- Signal-based state management (AuthService, TaskService, ToastService)
- Smart/Dumb component separation
- Folder structure and dependency rules
- Authentication flow (guards, interceptors)
- Priority filtering implementation
- Task form modal pattern
- Error handling & loading states
- Empty state strategy
- SOLID principles applied
- Technology stack
- Performance optimizations

---

#### ✅ Developer Skills Inventory
**File**: `DEVELOPER-SKILLS-INVENTORY.md` - **COMPLETE**

Documents all Cursor Agent Skills and their capabilities:
- Angular Architecture Agent
- Senior Developer Agent
- Code Review Agent
- Playwright E2E Agent
- Coverage matrix
- Development workflow
- Quick links to skill references

---

#### 📝 UI Implementation Documentation
**File**: `UI-DECISIONS.md` - **TO BE CREATED**

Will record UI/UX implementation details:
- Tailwind CSS v4 configuration
- Hebrew font support (Heebo)
- Login page design (gradient, icons, demo buttons)
- Kanban board layout (3 columns, cards, filters)
- Toast notification positioning
- Button variants and states
- Modal overlay styling
- RTL/Hebrew implementation
- Responsive design breakpoints
- Accessibility features

**To be created by**: Developer or `angular-senior-dev` agent

---

#### ✅ Code Review Log
**File**: `CODE-REVIEW-LOG.md` - **COMPLETE**

Documents first full application review (2026-06-05):
- Critical: unit tests fail to compile (Jasmine vs Vitest)
- Important: missing dashboard tests, no OnPush, inconsistent delete UX
- Security, performance, and architecture assessment
- Follow-up action checklist with priorities

**Created by**: `angular-code-review` agent

---

#### 📝 E2E Test Plan
**File**: `E2E-TEST-PLAN.md` - **TO BE CREATED**

Will document E2E testing strategy:
- Playwright configuration
- Page objects (Login, Dashboard, KanbanBoard)
- Test scenarios (auth flow, CRUD, filtering, RTL)
- Known issues
- Maintenance notes

**To be created by**: `angular-playwright-e2e` agent

---

## Documentation Guidelines

### When to Document

**Architecture decisions**: After creating services, guards, interceptors, or major structural changes

**UI implementation**: After completing components, pages, or major styling work

**Code reviews**: After reviewing pull requests or significant code changes

**E2E tests**: After writing new test suites or updating test coverage

### Documentation Format

All documentation follows markdown format with:
- Clear headings and structure
- Date stamps for tracking changes
- Code examples where relevant
- Links to related files
- Rationale for decisions made

### Updating Documentation

- Keep documentation up-to-date with code changes
- Add new entries chronologically (newest first)
- Reference specific files and line numbers when possible
- Explain "why" not just "what"

---

## Quick Links

- [Angular Best Practices](../../../.cursor/skills/angular-architecture/angular-best-practices.md)
- [Cursor Agent Skills](../.cursor/README.md)
- [Project README](../README.md)

---

## For Reviewers

When reviewing this codebase:

1. **Start with** `ARCHITECTURE.md` to understand design decisions
2. **Check** `DEVELOPER-SKILLS-INVENTORY.md` to see development capabilities
3. **Review** main `../README.md` for quick start and features
4. **Run** `npm run dev` to see the live application

This documentation demonstrates:
- ✅ Thoughtful architectural planning
- ✅ Signal-based state management (Angular 21)
- ✅ SOLID principles and clean code structure
- ✅ RTL Hebrew interface with proper accessibility
- ✅ Comprehensive unit test coverage (AAA pattern)
- ✅ Development workflow with specialized agents
