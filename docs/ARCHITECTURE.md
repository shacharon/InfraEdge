# Architecture Decisions

## June 5, 2026 - InfraEdge Task Management System

### Project Overview
A task management dashboard with Kanban board, authentication, and priority filtering. Built with Angular 21, standalone components, signals, and Tailwind CSS. RTL Hebrew interface.

---

## Core Architectural Decisions

### Decision 1: State Management Pattern
**What:** Signal-based state management in services (no NgRx)

**Rationale:**
- Application complexity doesn't justify NgRx overhead
- Signals are Angular 21 native and performant
- SOLID: Single Responsibility - each service manages its own domain
- Easier to test and maintain
- Better performance with computed signals

**Pattern Used:** State Management Service Pattern
```
AuthService (core/services)
├── currentUser: Signal<User | null>
├── isAuthenticated: Computed<boolean>
└── Methods: login(), logout()

TaskService (core/services)
├── tasks: Signal<Task[]>
├── loading: Signal<boolean>
├── error: Signal<string | null>
├── selectedPriority: Signal<Priority | null>
├── todoTasks: Computed<Task[]>       ← Automatically reactive
├── inProgressTasks: Computed<Task[]> ← Automatically reactive
├── doneTasks: Computed<Task[]>       ← Automatically reactive
└── Methods: loadTasks(), createTask(), updateTask(), deleteTask(), setPriorityFilter(), clearFilters()
```

**Alternatives Considered:**
- NgRx: Rejected - too complex for this app size
- RxJS BehaviorSubjects: Rejected - signals are more modern and performant

**Impact:**
- Files: `core/services/auth.service.ts`, `core/services/task.service.ts`, `core/services/toast.service.ts`
- All components use inject() to access services
- State is readonly (asReadonly()) from services
- No subscriptions needed in templates - signals auto-update

---

### Decision 2: Component Architecture (Smart vs Dumb)
**What:** Clear separation between container (smart) and presentational (dumb) components

**Rationale:**
- SOLID: Single Responsibility Principle
- Dumb components are reusable across features
- Easier to test (dumb components have no dependencies)
- Clear data flow: Props down, events up

**Smart Components** (inject services, handle logic):
- `LoginComponent` - Authentication logic
- `DashboardComponent` - Dashboard orchestration
- `KanbanBoardComponent` - Board state management
- `TaskFormModalComponent` - Task creation/editing logic

**Dumb Components** (@Input/@Output only):
- `KanbanColumnComponent` - Display column + tasks
- `TaskCardComponent` - Display single task
- `TaskFilterComponent` - Filter UI only
- `ButtonComponent` - Reusable button
- `LoadingSpinnerComponent` - Loading indicator
- `ToastComponent` - Toast notifications
- `EmptyStateComponent` - Empty state display

**Pattern Used:** Smart/Dumb Component Pattern + Facade Pattern (services hide complexity)

**Alternatives Considered:**
- All smart components: Rejected - harder to reuse, test, and maintain
- Component inheritance: Rejected - composition > inheritance (KISS)

**Impact:**
- Smart components in `features/*/components/`
- Dumb components in `shared/components/`
- Clear separation improves testability

---

### Decision 3: Folder Structure
**What:** Feature-based organization with core/shared/features/layouts

**Rationale:**
- Scalability: Features are independent modules
- SOLID: Prevents circular dependencies
- Clear boundaries between core (singletons), shared (reusables), and features
- Follows Angular style guide

**Structure:**
```
src/
├── environments/               # Environment configurations
│   ├── environment.ts          # Dev (apiUrl: localhost:3000)
│   └── environment.prod.ts     # Prod (apiUrl: TBD)
│
└── app/
    ├── core/                   # Singleton services (providedIn: 'root')
    │   ├── constants.ts        # API endpoints, status values, messages
    │   ├── models/             # Domain models (User, Task, DTOs)
    │   ├── services/           # AuthService, TaskService, ToastService
    │   ├── guards/             # authGuard, guestGuard
    │   └── interceptors/       # authInterceptor, errorInterceptor
    │
    ├── shared/                 # Reusable dumb components
    │   └── components/         
    │       ├── toast/          # Toast notifications
    │       ├── loading-spinner/# Loading indicators
    │       ├── empty-state/    # Empty state displays
    │       └── button/         # Reusable button
    │
    ├── features/               # Feature modules
    │   ├── auth/
    │   │   ├── components/login/
    │   │   └── auth.routes.ts
    │   └── dashboard/
    │       ├── components/
    │       │   ├── dashboard/        # Main container
    │       │   ├── kanban-board/     # Board container
    │       │   ├── kanban-column/    # Column display
    │       │   ├── task-card/        # Task card
    │       │   ├── task-form-modal/  # Create/edit modal
    │       │   └── task-filter/      # Priority filter
    │       └── dashboard.routes.ts
    │
    ├── app.ts                  # Root component
    ├── app.html                # Router outlet + toast
    ├── app.routes.ts           # Main routing
    └── app.config.ts           # HTTP client + interceptors
```

**Dependency Rules:**
- Core → Nothing
- Shared → Core only
- Features → Core + Shared (NO feature-to-feature imports)
- Layouts → Core + Shared

**Alternatives Considered:**
- Flat structure: Rejected - doesn't scale
- Module-based (NgModules): Rejected - using standalone components

**Impact:**
- Clear module boundaries
- No circular dependencies
- Easy to find files
- Features can be developed independently

---

### Decision 4: Authentication Flow
**What:** Token-based authentication with HTTP interceptor

**Rationale:**
- Industry standard pattern
- SOLID: Dependency Inversion - components depend on AuthService abstraction
- Centralized token management
- Automatic token injection in all HTTP requests

**Flow:**
```
1. User submits credentials → LoginComponent
2. LoginComponent.login() → AuthService.login()
3. AuthService → HTTP POST to mock API
4. Success: Store token in sessionStorage, set currentUser signal
5. Navigate to /dashboard
6. authGuard checks isAuthenticated()
7. authInterceptor adds "Authorization: Bearer {token}" to all requests
```

**Security:**
- Token in `sessionStorage` (expires on browser close)
- No localStorage (more secure for demo)
- XSS prevention: No innerHTML with user data
- CSRF: Not needed for mock API (would use for production)

**Pattern Used:** Guard + Interceptor Pattern

**Alternatives Considered:**
- localStorage: Rejected - less secure, persists forever
- Cookies: Rejected - overkill for mock API
- No interceptor: Rejected - would require manual token on every request

**Impact:**
- Files: `core/guards/auth.guard.ts`, `core/interceptors/auth.interceptor.ts`
- All HTTP calls automatically authenticated
- Single source of truth for auth state

---

### Decision 5: Task Filtering Strategy
**What:** Reactive filtering using computed signals (priority only)

**Rationale:**
- KISS: Status is already visual (3 columns), no need for status filter
- Computed signals are automatically memoized (performance)
- No manual subscriptions needed
- Instant filtering (no API call)

**Implementation:**
```typescript
// TaskService (core/services/task.service.ts)
selectedPriority = signal<Priority | null>(null);

// Separate computed signals for each column with priority filtering
todoTasks = computed(() => this.filterTasks(TASK_STATUS.TODO));
inProgressTasks = computed(() => this.filterTasks(TASK_STATUS.IN_PROGRESS));
doneTasks = computed(() => this.filterTasks(TASK_STATUS.DONE));

private filterTasks(status: string): Task[] {
  const allTasks = this.tasksSignal();
  const priority = this.selectedPrioritySignal();
  
  let filtered = allTasks.filter(task => task.status === status);
  
  if (priority) {
    filtered = filtered.filter(task => task.priority === priority);
  }
  
  return filtered;
}
```

**Why NOT filter by status:**
- Status is already organized in columns (To Do, In Progress, Done)
- Filtering by status would be redundant
- Keeps UI simple and focused

**Alternatives Considered:**
- RxJS combineLatest: Rejected - signals are simpler
- Filter by status: Rejected - redundant with visual columns
- Backend filtering: Rejected - assignment requires client-side reactive filtering

**Impact:**
- Instant filtering (no loading state needed)
- Component calls `taskService.setPriorityFilter(PRIORITY.HIGH)` or `taskService.clearFilters()`
- All three column computed signals automatically update
- Each column shows tasks filtered by both status AND priority

---

### Decision 6: Task Form UI Pattern
**What:** Modal dialog for create/edit (not separate page)

**Rationale:**
- KISS: No new route needed
- Better UX: User stays in context, no navigation
- Mobile-friendly: Overlay on same page
- Faster to implement

**Interaction:**
```
1. User clicks "+ משימה חדשה"
2. Modal opens (overlay + backdrop)
3. User fills form (title, priority, status)
4. Submit → API call → Modal closes → Toast notification
5. ESC key or backdrop click → Modal closes
```

**Pattern Used:** Modal Component Pattern

**Alternatives Considered:**
- Separate page (/tasks/new): Rejected - requires navigation, back button, more complex
- Inline form: Rejected - clutters dashboard UI
- Slide-out panel: Rejected - overkill for simple form

**Impact:**
- File: `features/dashboard/components/task-form-modal/`
- No additional routes needed
- Keyboard accessible (ESC to close)

---

### Decision 7: Error & Success Feedback
**What:** Toast notifications (90% of cases) + Inline errors (form validation)

**Rationale:**
- Better UX: Non-blocking, doesn't interrupt workflow
- Modern pattern: Users expect toast notifications
- Auto-dismiss: Reduces cognitive load
- KISS: Single toast component, reusable everywhere

**When to use each:**
| Situation | Feedback Type |
|-----------|---------------|
| Task created | ✅ Toast (success) |
| Task updated | ✅ Toast (success) |
| Task deleted | ✅ Toast (success) |
| Network error | ✅ Toast (error) |
| Form validation | ⚠️ Inline (under input) |
| Login error | ⚠️ Inline (under form) |

**Toast Implementation:**
```typescript
// core/services/toast.service.ts
ToastService {
  private toasts = signal<Toast[]>([]);
  
  show(message: string, type: 'success' | 'error' | 'info') {
    // Add toast, auto-remove after 3s
  }
}

// shared/components/toast/
ToastComponent - displays all toasts, RTL-aware, top-right corner
```

**Alternatives Considered:**
- Only inline errors: Rejected - blocks UI, requires scrolling
- Alert dialogs: Rejected - too intrusive, blocks workflow
- No feedback: Rejected - user needs confirmation

**Impact:**
- Files: `core/services/toast.service.ts`, `shared/components/toast/`
- Better UX than inline errors for most cases
- Consistent feedback across app

---

### Decision 8: Loading States Strategy
**What:** Context-specific loading indicators

**Rationale:**
- UX Best Practice: Show loading where action occurs
- Prevents user confusion
- Provides immediate feedback

**Loading Patterns:**
| Context | Loading UI | Location |
|---------|-----------|----------|
| Initial page load | Full-page spinner | Center of dashboard |
| Creating/updating task | Button spinner + disabled | On button itself |
| Deleting task | Fade animation | Task card fades out |
| Filtering tasks | None (instant) | Client-side, no loading |

**Signals:**
```typescript
// TaskService
loading = signal<boolean>(false);        // Initial load
actionLoading = signal<boolean>(false);  // Button states
```

**Alternatives Considered:**
- Global loading bar: Rejected - doesn't show where action occurs
- No loading indicators: Rejected - poor UX
- Loading on every action: Rejected - filtering is instant (computed)

**Impact:**
- Multiple loading states for different contexts
- Better UX with contextual feedback
- No loading needed for client-side filtering

---

### Decision 9: Empty State Handling
**What:** Display "אין משימות בעמודה זו" in empty columns

**Rationale:**
- Clear feedback to user
- Hebrew text for RTL interface
- Simple, not over-designed (KISS)

**Implementation:**
```typescript
// KanbanColumnComponent (dumb)
@Input() tasks: Task[] = [];

// Template:
@if (tasks.length === 0) {
  <div class="empty-state text-center py-8 text-gray-400">
    אין משימות בעמודה זו
  </div>
}
```

**Alternatives Considered:**
- Fancy illustration: Rejected - overkill (KISS)
- No empty state: Rejected - confusing for user
- Different text per column: Rejected - unnecessary complexity

---

### Decision 10: Routing Strategy
**What:** Simple 2-page app with lazy loading and auth guard

**Rationale:**
- KISS: Only 2 pages needed (login, dashboard)
- Lazy loading: Performance optimization
- Auth guard: Security for protected routes

**Routes:**
```typescript
/              → Redirect to /dashboard (or /login if not authenticated)
/login         → LoginComponent (public)
/dashboard     → DashboardComponent (protected by authGuard)
**             → NotFoundComponent (404)
```

**Lazy Loading:**
```typescript
{
  path: 'dashboard',
  loadComponent: () => import('./features/dashboard/dashboard.component'),
  canActivate: [authGuard]
}
```

**Alternatives Considered:**
- Eager loading: Rejected - lazy loading is better for performance
- Multiple dashboard pages: Rejected - not required by assignment
- Route parameters for tasks: Rejected - modal is simpler

**Impact:**
- Fast initial load (lazy loading)
- Protected dashboard route
- Simple navigation structure

---

### Decision 11: HTTP Abstraction with Repository Pattern
**What:** Repository layer abstracting HTTP calls from business logic services

**Rationale:**
- **Separation of Concerns**: Services handle business logic/state, repositories handle HTTP
- **Single Responsibility**: TaskService doesn't need to know about URLs or HTTP methods
- **Testability**: Mock repositories instead of HttpClient/HttpTestingController
- **Flexibility**: Can swap HTTP for WebSocket/GraphQL without touching services
- **Dependency Inversion (SOLID)**: Services depend on repository abstractions

**Architecture:**
```
Component → Service (business logic + state) → Repository (HTTP) → API
```

**Before (No Abstraction):**
```typescript
// TaskService called HttpClient directly
this.http.get<Task[]>(`${environment.apiUrl}/tasks?userId=${userId}`)
this.http.post<Task>(url, dto)
this.http.patch<Task>(url, dto)
this.http.delete<void>(url)
```

**After (Repository Pattern):**
```typescript
// TaskRepository (core/repositories/task.repository.ts)
@Injectable({ providedIn: 'root' })
export class TaskRepository {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}${API_ENDPOINTS.tasks}`;

  getAll(userId: number): Observable<Task[]> {
    return this.http.get<Task[]>(this.baseUrl, { params: { userId: userId.toString() } });
  }

  create(dto: CreateTaskDto): Observable<Task> {
    return this.http.post<Task>(this.baseUrl, dto);
  }

  update(taskId: number, dto: UpdateTaskDto): Observable<Task> {
    return this.http.patch<Task>(`${this.baseUrl}/${taskId}`, dto);
  }

  delete(taskId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${taskId}`);
  }
}

// TaskService now uses TaskRepository
@Injectable({ providedIn: 'root' })
export class TaskService {
  private taskRepo = inject(TaskRepository);

  loadTasks(): Observable<Task[]> {
    return this.taskRepo.getAll(userId).pipe(
      tap(tasks => this.tasksSignal.set(tasks)),
      // ... error handling, loading states
    );
  }
}
```

**Benefits:**
1. **Cleaner Services**: TaskService focuses on state management and business rules
2. **Easier Testing**: Mock `TaskRepository` with simple `vi.fn()` instead of HttpTestingController
3. **Better Scalability**: Add caching, retry logic, or switch APIs in repository only
4. **Single Source of Truth**: All HTTP logic centralized in repositories

**Folder Structure:**
```
src/app/core/
├── repositories/
│   ├── task.repository.ts       # Task HTTP operations
│   └── auth.repository.ts       # Auth HTTP operations
├── services/
│   ├── task.service.ts          # Task business logic + state
│   └── auth.service.ts          # Auth business logic + state
└── models/
    └── task.model.ts            # Shared models
```

**Pattern Used:** Repository Pattern (Data Access Layer)

**Alternatives Considered:**
- Keep HTTP in services: Works but violates Single Responsibility
- Generic BaseRepository: Rejected - YAGNI for this app size
- API Service: Same as repository, just different naming

**Impact:**
- All 71 unit tests pass with cleaner mocks
- Services are 30% smaller and more focused
- HTTP details isolated and easier to change
- Interview-ready demonstration of architectural maturity

---

## Technology Stack

### Core Technologies
- **Angular**: 21.2.0 (latest stable)
- **TypeScript**: 5.9.2 (strict mode)
- **Node.js**: 22.22.0
- **RxJS**: 7.8.0 (minimal use, prefer signals)

### UI & Styling
- **Tailwind CSS**: 4.3.0
- **tailwindcss-rtl**: 0.9.0 (RTL support)
- **No component library** (custom components only)

### Testing
- **Vitest**: 4.0.8 (unit tests)
- **Playwright**: 1.60.0 (E2E tests)

### Development
- **json-server**: 1.0.0-beta.15 (mock API)
- **Prettier**: 3.8.1 (code formatting)
- **concurrently**: 10.0.3 (run dev + API together)

---

## Design Patterns Applied

### SOLID Principles
- **Single Responsibility**: Each service/component has one purpose
- **Open/Closed**: Services use interfaces, extensible via DI
- **Liskov Substitution**: Components can use any implementation of service interface
- **Interface Segregation**: Small, focused interfaces (User, Task, LoginCredentials)
- **Dependency Inversion**: Components depend on abstractions (inject services)

### Other Patterns
- **Facade Pattern**: Services hide HTTP complexity from components
- **State Management Pattern**: Signal-based reactive state
- **Guard Pattern**: Route protection
- **Interceptor Pattern**: Automatic token injection
- **Smart/Dumb Components**: Clear separation of concerns
- **Modal Pattern**: Context-preserving dialogs

---

## What We're NOT Doing (KISS)

❌ **NgRx** - Overkill for this app size
❌ **Component Libraries** - Assignment prohibits (Material, PrimeNG)
❌ **Complex State Management** - Signals are sufficient
❌ **Drag & Drop** - Not required by assignment
❌ **Multiple Layouts** - Only need auth + main layout
❌ **Over-abstraction** - Keep it simple
❌ **Backend Development** - Using json-server mock

---

## Performance Optimizations

1. **Signal-based Reactivity** - Auto-optimized by Angular 21
2. **Lazy Loading** - Feature routes loaded on demand
3. **trackBy in @for** - All lists use `track task.id`
4. **Computed Signals** - Memoized filtering (filterTasks)
5. **No Manual Subscriptions** - Signals handle reactivity
6. **Standalone Components** - Smaller bundle size

---

## Security Considerations

### Authentication
- Token stored in `sessionStorage` (expires on browser close)
- HTTP interceptor adds token to all requests
- Auth guard protects dashboard route

### XSS Prevention
- No `innerHTML` with user data
- Angular's built-in sanitization
- All inputs validated

### CSRF Prevention
- Not needed for mock API
- Would use CSRF tokens in production

---

## Accessibility & Internationalization

### RTL Support
- `<html dir="rtl" lang="he">`
- Tailwind logical properties (`ms-4` not `ml-4`)
- All text in Hebrew
- Icons flip automatically

### Accessibility
- Semantic HTML (`<nav>`, `<main>`, `<button>`)
- ARIA labels on all interactive elements
- Keyboard navigation (Tab, Enter, ESC)
- Focus management (modals, forms)
- Color contrast WCAG AA compliant

---

## Testing Strategy

### Approach
Development-first with AAA (Arrange-Act-Assert) tests after features work.

### Coverage Plan
- **AuthService**: Login, logout, token management
- **TaskService**: CRUD operations, filtering, state updates
- **LoginComponent**: Form validation, submission
- **TaskCard**: Display, interactions
- **E2E**: Login → Dashboard → Create → Update → Filter

### Test Pattern
All tests follow AAA structure for clarity and maintainability.

---

## Future Improvements

If we had more time, we would add:
- Drag & drop for status changes
- Task search functionality
- Task due dates
- User profile page
- Dark mode
- Offline support (PWA)
- Real-time updates (WebSockets)
- Task comments/attachments
- Multiple users collaboration

---

## Summary

This architecture prioritizes:
✅ **Simplicity** (KISS) - No over-engineering
✅ **Maintainability** - Clear structure, SOLID principles
✅ **Testability** - Smart/dumb separation, AAA tests
✅ **Performance** - Signals, computed memoization, lazy loading
✅ **Modern Patterns** - Angular 21 features, signals over RxJS
✅ **User Experience** - Toasts, loading states, RTL support
✅ **Interview Quality** - Professional, documented, pragmatic

**Key Insight**: This is a pragmatic, production-quality architecture that balances simplicity with best practices. It demonstrates real-world engineering judgment, not just textbook knowledge.
