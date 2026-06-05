# InfraEdge Folder Structure

Created: June 5, 2026

## Complete Application Structure

```
src/
├── environments/               # 🆕 CREATED - Environment configurations
│   ├── environment.ts          # ✅ CREATED - Development config (apiUrl: localhost:3000)
│   └── environment.prod.ts     # ✅ CREATED - Production config (TODO: update with prod URL)
│
└── app/
    ├── app.ts                  # ✅ Existing (Angular 21 main component)
    ├── app.html                # ✅ Existing (main template)
    ├── app.css                 # ✅ Existing (main styles)
    ├── app.config.ts           # ✅ Existing (app configuration)
    ├── app.routes.ts           # ✅ Existing (main routing)
    │
    ├── core/                   # 🆕 CREATED - Singleton services & utilities
│   ├── constants.ts            # ✅ CREATED - App-wide constants
│   │
│   ├── models/                 # Domain models and interfaces
│   │   ├── user.model.ts       # ✅ CREATED - User, LoginCredentials
│   │   └── task.model.ts       # ✅ CREATED - Task, TaskStatus, Priority
│   │
│   ├── services/               # Singleton services (providedIn: 'root')
│   │   ├── auth.service.ts     # ✅ CREATED - Authentication & token
│   │   ├── task.service.ts     # ✅ CREATED - Task CRUD & state
│   │   └── toast.service.ts    # 📝 TO CREATE - Toast notifications
│   │
│   ├── guards/                 # Route guards
│   │   ├── auth.guard.ts       # ✅ CREATED - Protect dashboard route
│   │   └── guest.guard.ts      # ✅ CREATED - Redirect logged-in users
│   │
│   └── interceptors/           # HTTP interceptors
│       ├── auth.interceptor.ts # ✅ CREATED - Add token to requests
│       └── error.interceptor.ts # ✅ CREATED - Handle HTTP errors globally
│
    ├── shared/                     # 🆕 CREATED - Reusable dumb components
    │   ├── components/             # Presentational components
    │   │   ├── toast/              # ✅ CREATED - Toast notification display
    │   │   │   ├── toast.component.ts
    │   │   │   ├── toast.component.html
    │   │   │   └── toast.component.css
    │   │   │
    │   │   ├── loading-spinner/    # ✅ CREATED - Loading indicator
    │   │   │   ├── loading-spinner.component.ts
    │   │   │   ├── loading-spinner.component.html
    │   │   │   └── loading-spinner.component.css
    │   │   │
    │   │   ├── empty-state/        # ✅ CREATED - Empty state component
    │   │   │   ├── empty-state.component.ts
    │   │   │   ├── empty-state.component.html
    │   │   │   └── empty-state.component.css
    │   │   │
    │   │   └── button/             # ✅ CREATED - Reusable button
    │   │       ├── button.component.ts
    │   │       ├── button.component.html
    │   │       └── button.component.css
    │   │
    │   └── pipes/                  # Utility pipes
    │       └── (future pipes)      # 📝 Hebrew date formatting, etc.
│
    ├── features/                   # 🆕 CREATED - Feature modules
    │   ├── auth/                   # Authentication feature
    │   │   ├── components/
    │   │   │   └── login/          # ✅ CREATED - Login page (smart)
    │   │   │       ├── login.component.ts
    │   │   │       ├── login.component.html
    │   │   │       ├── login.component.css
    │   │   │       └── login.component.spec.ts
    │   │   │
    │   │   └── auth.routes.ts      # ✅ CREATED - Auth routing config
│   │
│   └── dashboard/              # Dashboard feature
│       ├── components/
│       │   ├── dashboard/      # ✅ CREATED - Dashboard container (smart)
│       │   ├── kanban-board/   # ✅ CREATED - Board container (smart)
│       │   ├── kanban-column/  # ✅ CREATED - Column display (dumb)
│       │   ├── task-card/      # ✅ CREATED - Task card (dumb)
│       │   ├── task-form-modal/# ✅ CREATED - Create/edit modal (smart)
│       │   └── task-filter/    # ✅ CREATED - Priority filter (dumb)
│       │
│       └── dashboard.routes.ts # ✅ CREATED - Dashboard routing config
│
└── layouts/                    # 🆕 CREATED - Layout wrappers
    ├── main-layout/            # 📝 TO CREATE - Header + content
    │   ├── main-layout.component.ts
    │   ├── main-layout.component.html
    │   └── main-layout.component.css
    │
    └── auth-layout/            # 📝 TO CREATE - Simple login layout
        ├── auth-layout.component.ts
        ├── auth-layout.component.html
        └── auth-layout.component.css
```

---

## Legend

- ✅ **Existing** - Already in project (Angular CLI generated)
- 🆕 **CREATED** - Folder structure created (empty with .gitkeep)
- 📝 **TO CREATE** - Files to be created in next phases

---

## Folder Purpose

### `/core`
**What:** Singleton services, guards, interceptors, models
**Purpose:** App-wide utilities that are used everywhere
**Rule:** providedIn: 'root', no feature dependencies

### `/shared`
**What:** Reusable dumb components, pipes, directives
**Purpose:** UI components that can be used across features
**Rule:** Only @Input/@Output, no service injection

### `/features`
**What:** Feature-based modules (auth, dashboard)
**Purpose:** Organized by business domain
**Rule:** Features are independent, no cross-feature imports

### `/layouts`
**What:** Page layout wrappers
**Purpose:** Consistent page structure
**Rule:** Wrap feature components with header/navigation

---

## Dependency Rules

```
Core      →  Nothing
Shared    →  Core only
Features  →  Core + Shared (NO feature-to-feature)
Layouts   →  Core + Shared
```

**This prevents circular dependencies!**

---

## Next Steps

### Phase 2A: Core Layer ✅ COMPLETE
1. ✅ Create models (User, Task interfaces)
2. ✅ Create AuthService
3. ✅ Create TaskService
4. ✅ Create ToastService
5. ✅ Create authGuard + guestGuard
6. ✅ Create authInterceptor + errorInterceptor
7. ✅ Register interceptors in app.config.ts
8. ✅ Write unit tests (auth.service.spec.ts, task.service.spec.ts, toast.service.spec.ts)

### Phase 2B: Shared Components ✅ COMPLETE
1. ✅ Create Toast (with ToastService integration)
2. ✅ Create LoadingSpinner (sm/md/lg sizes)
3. ✅ Create EmptyState (3 icon variants)
4. ✅ Create Button (4 variants, loading state)

### Phase 2C: Auth Feature ✅ COMPLETE
1. ✅ Create LoginComponent (with reactive forms)
2. ✅ Create auth.routes.ts (with lazy loading & guest guard)
3. ✅ Wire up authentication (AuthService + ToastService integration)
4. ✅ Unit tests (19 test cases with AAA pattern)

### Phase 2D: Dashboard Feature ✅ COMPLETE
1. ✅ Create Dashboard container
2. ✅ Create Kanban Board
3. ✅ Create Kanban Column (with empty state)
4. ✅ Create Task Card (with priority badges)
5. ✅ Create Task Form Modal (create/edit/delete)
6. ✅ Create Task Filter (priority filtering)
7. ✅ Create dashboard.routes.ts (lazy loading + auth guard)
8. ✅ Wire up app.routes.ts
9. ✅ Update app component (toast integration)

### Phase 2E: Polish ✅ MOSTLY COMPLETE
1. ✅ Error handling (toasts for all operations)
2. ✅ Loading states (spinners, button loading)
3. ✅ RTL Hebrew (proper alignment, Heebo font)
4. ✅ Tailwind CSS v4 configured
5. ✅ Beautiful login page (gradient, icons)
6. 📝 Layouts (optional - dashboard has built-in header)
7. 📝 Additional polish as needed

---

## Files Created

**Phase 2A - Core Layer:** ✅ COMPLETE
- 2 models (user, task)
- 3 services + 3 unit tests (auth, task, toast)
- 2 guards (auth, guest)
- 2 interceptors (auth, error)
- 1 constants file
- 2 environment files
- Total: **15 files**

**Phase 2B - Shared Components:** ✅ COMPLETE
- 4 components × 3 files each (toast, spinner, empty-state, button)
- Total: **12 files**

**Phase 2C - Auth Feature:** ✅ COMPLETE
- Login component (3 files + 1 test)
- Auth routes (1 file)
- Total: **5 files**

**Phase 2D - Dashboard Feature:** ✅ COMPLETE
- 6 components × 3 files each (dashboard, board, column, card, modal, filter)
- Dashboard routes (1 file)
- Total: **19 files**

**Configuration & Root:**
- App files (app.ts, app.html, app.css)
- Routes & config
- Tailwind config
- Total: **~10 files**

**Grand Total: ~61 files created** ✅

---

**Status:** Project fully functional! ✅
**Next:** Testing, polish, or deployment
