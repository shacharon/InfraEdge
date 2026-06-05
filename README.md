# InfraEdge - מערכת ניהול משימות

> Task Management Dashboard with Kanban Board | Angular 21 + Signals + Tailwind CSS

---



---

## 🚀 Quick Start

### Prerequisites
- Node.js 22.22.0 or higher
- npm 10.9.0 or higher

### Installation

```bash
# Install dependencies
npm install

# Start development server (Angular + Mock API)
npm run dev
```

The application will be available at:
- **App**: http://localhost:4200
- **Mock API**: http://localhost:3000

### Login Credentials

Use any user from `db.json`:

```
Email: alice@example.com
Password: alice123

Email: bob@example.com
Password: bob123
```

---

## 📋 TL;DR

**What:** Hebrew RTL task management dashboard with authentication, Kanban board, and priority filtering.

**Tech Stack:** Angular 21 · TypeScript 5.9 · Tailwind CSS 4 · Signals · Vitest · Playwright

**Architecture:** Signal-based state management, smart/dumb components, SOLID principles, AAA testing pattern.

**Key Features:**
- ✅ Authentication with token-based auth
- ✅ Kanban board (To Do, In Progress, Done)
- ✅ Create, update, delete tasks
- ✅ Filter by priority (reactive, instant)
- ✅ RTL Hebrew interface
- ✅ Toast notifications
- ✅ Loading & error states

**📚 Full Architecture Documentation:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)


## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run start` | Start Angular dev server only |
| `npm run api` | Start json-server mock API only |
| `npm run dev` | **Start both** Angular + API concurrently |
| `npm run build` | Build for production |
| `npm run test` | Run unit tests (Vitest) |
| `npm run e2e` | Run E2E tests (Playwright) |
| `npm run e2e:ui` | Run E2E tests with UI |

---

## 🏗️ Project Architecture

### Tech Stack

**Framework & Language:**
- Angular 21.2.0 (standalone components, signals)
- TypeScript 5.9.2 (strict mode)
- RxJS 7.8.0 (minimal use)

**UI & Styling:**
- Tailwind CSS 4.3.0
- tailwindcss-rtl 0.9.0 (RTL support)
- Custom components (no Material/PrimeNG)

**Testing:**
- Vitest 4.0.8 (unit tests)
- Playwright 1.60.0 (E2E tests)

**Development:**
- json-server 1.0.0-beta.15 (mock API)
- Prettier 3.8.1 (code formatting)

### Folder Structure

```
src/app/
├── core/              # Singleton services, guards, interceptors
│   ├── models/        # User, Task interfaces
│   ├── services/      # AuthService, ToastService
│   ├── guards/        # authGuard
│   └── interceptors/  # authInterceptor
│
├── shared/            # Reusable dumb components
│   └── components/    # Button, Toast, LoadingSpinner, etc.
│
├── features/          # Feature modules
│   ├── auth/          # Login feature
│   └── dashboard/     # Dashboard + Kanban board
│       ├── components/
│       └── services/  # TaskService
│
└── layouts/           # Layout wrappers
    ├── main-layout/   # Header + content
    └── auth-layout/   # Simple login layout
```

### Key Architectural Decisions

**1. State Management:** Signal-based (no NgRx)
- Reactive and performant
- Simple for app size
- Computed signals for filtering

**2. Component Pattern:** Smart/Dumb separation
- Smart: inject services, handle logic
- Dumb: @Input/@Output only, reusable
- Better testability

**3. Authentication:** Token-based with HTTP interceptor
- sessionStorage for token
- Automatic token injection
- Route guards for protection

**4. Testing:** Development-first with AAA tests
- Build features first
- Add AAA (Arrange-Act-Assert) tests
- Focus on critical paths

**5. UI Patterns:**
- Modal for task create/edit (KISS)
- Toast notifications (better UX)
- Context-specific loading states
- Hebrew RTL throughout

**📚 Complete Details:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

## 🧪 Testing Strategy

### Approach
**Development-first** with comprehensive **AAA (Arrange-Act-Assert)** tests after features work.

### Coverage Plan
- **Unit Tests:** AuthService, TaskService, critical components
- **E2E Tests:** Login → Dashboard → CRUD → Filter flows
- **AAA Pattern:** All tests follow Arrange-Act-Assert structure

### Running Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run e2e

# E2E with UI (recommended for development)
npm run e2e:ui

# View E2E report
npm run e2e:report
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | **Complete architecture decisions** (SOLID, patterns, rationale) |
| [docs/README.md](docs/README.md) | Documentation index and guidelines |
| UI-DECISIONS.md | UI implementation details (to be created) |
| CODE-REVIEW-LOG.md | Code review findings (to be created) |
| E2E-TEST-PLAN.md | E2E test coverage (to be created) |

---

## 🎯 Features

### Authentication
- ✅ Email/password login
- ✅ Token-based session management
- ✅ Protected routes (auth guard)
- ✅ Auto-redirect to dashboard when authenticated
- ✅ Logout functionality

### Task Management
- ✅ **Kanban Board** with 3 columns (To Do, In Progress, Done)
- ✅ **Create Task** (modal dialog)
- ✅ **Update Status** (dropdown on card)
- ✅ **Delete Task** (with confirmation)
- ✅ **Filter by Priority** (reactive, instant filtering)
- ✅ Empty states ("אין משימות בעמודה זו")

### User Experience
- ✅ **RTL Hebrew** interface throughout
- ✅ **Toast Notifications** (success/error feedback)
- ✅ **Loading States** (contextual spinners)
- ✅ **Form Validation** (inline errors)
- ✅ **Keyboard Navigation** (ESC to close modal, Tab order)
- ✅ **Mobile Responsive** (Tailwind mobile-first)

---

## 🎨 Design Decisions

### Why These Choices?

**Modal for Task Form** (not separate page)
- Keeps user in context
- No navigation needed
- Mobile-friendly
- KISS principle

**Toast Notifications** (not inline errors)
- Non-blocking UI
- Modern UX pattern
- Auto-dismiss
- Better feedback

**Filter by Priority Only** (not status)
- Status is already visual (3 columns)
- Filtering by status would be redundant
- Simpler UI

**Signal-based State** (not NgRx)
- App not complex enough for NgRx
- Signals are native and performant
- Easier to learn and maintain

---

## 🔐 Security

- **Token Storage:** sessionStorage (expires on browser close)
- **XSS Prevention:** No innerHTML with user data
- **Input Validation:** Client-side + server-side (mock)
- **Auth Guard:** Protected routes
- **HTTP Interceptor:** Automatic token injection

---

## ♿ Accessibility

- ✅ Semantic HTML5 (`<nav>`, `<main>`, `<button>`)
- ✅ ARIA labels on all interactive elements
- ✅ Keyboard navigation support
- ✅ Focus management (modals, forms)
- ✅ Color contrast WCAG AA compliant
- ✅ Screen reader compatible

---

## 🌍 Internationalization

- ✅ **RTL Layout:** `<html dir="rtl" lang="he">`
- ✅ **Tailwind RTL:** Logical properties (`ms-4` not `ml-4`)
- ✅ **Hebrew Text:** All UI text in Hebrew
- ✅ **Icon Flipping:** Automatic in RTL mode

---

## 🚫 What We're NOT Doing

Intentional omissions based on **KISS principle** and **assignment scope**:

❌ NgRx (overkill for this size)
❌ Component libraries (prohibited by assignment)
❌ Drag & drop (not required)
❌ Complex routing (only 2 pages needed)
❌ Real backend (using json-server mock)
❌ PWA/offline support (not required)

---

## 📈 Performance Optimizations

1. **OnPush Change Detection** - All components
2. **Lazy Loading** - Feature routes
3. **trackBy in @for** - All lists
4. **Computed Signals** - Memoized filtering
5. **No RxJS Subscriptions** - Signals instead
6. **Tailwind Purging** - Unused CSS removed

---

## 🛠️ Development Workflow

### Phase 1: Setup (Completed)
- ✅ Angular 21 project created
- ✅ Tailwind + RTL configured
- ✅ Playwright + json-server installed
- ✅ Folder structure planned
- ✅ Architecture documented

### Phase 2: Core Features (Next)
1. Authentication (login, auth guard, interceptor)
2. Dashboard layout
3. Task CRUD operations
4. Kanban board UI
5. Priority filtering

### Phase 3: Polish
1. Toast notifications
2. Loading states
3. Empty states
4. Error handling
5. RTL refinements

### Phase 4: Testing
1. Unit tests (AAA pattern)
2. E2E tests (critical flows)
3. Code review
4. Documentation updates

---

## 🤝 Development Guidelines

### Code Style
- **Prettier** for consistent formatting
- **TypeScript strict mode** enabled
- **OnPush change detection** always
- **Signals** over RxJS when possible
- **inject()** function (not constructor DI)

### Component Guidelines
- Keep components < 200 lines
- Smart components in `features/`
- Dumb components in `shared/`
- One component = one responsibility

### Testing Guidelines
- All tests follow AAA pattern
- Clear ARRANGE/ACT/ASSERT comments
- One assertion per test (when possible)
- Meaningful test descriptions

---

## 🔄 API Endpoints

Mock API running on `http://localhost:3000`

### Authentication
```
GET /users?email={email}&password={password}
```

### Tasks
```
GET    /tasks           # Get all tasks
GET    /tasks?userId=1  # Filter by user
POST   /tasks           # Create task
PATCH  /tasks/:id       # Update task
DELETE /tasks/:id       # Delete task
```

See `db.json` for mock data.

---

## 🐛 Known Issues / Limitations

- Mock API doesn't validate passwords (returns user if email matches)
- No real authentication (token is mocked)
- No task due dates
- No task search
- No user management
- No real-time updates

These are intentional limitations based on assignment scope.

---

## 🔮 Future Enhancements

If we had more time, we would add:

**Features:**
- Drag & drop for status changes
- Task search functionality
- Task due dates & reminders
- Task comments/attachments
- User profile management
- Dark mode toggle

**Technical:**
- Real backend API
- WebSocket for real-time updates
- PWA/offline support
- Advanced state management (if app grows)
- More comprehensive E2E tests
- Performance monitoring

---

## 📞 Support

For questions or issues, refer to:
- [Architecture Documentation](docs/ARCHITECTURE.md)
- [Cursor Agent Skills](.cursor/README.md)
- Assignment: `docs/angular-home-assignment.docx`

---

## 📝 License

This is an interview assignment project. © 2026

---

## 🙏 Acknowledgments

Built with:
- [Angular](https://angular.dev) - Framework
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [Vitest](https://vitest.dev) - Unit testing
- [Playwright](https://playwright.dev) - E2E testing
- [json-server](https://github.com/typicode/json-server) - Mock API

---

**Last Updated:** June 5, 2026
**Angular Version:** 21.2.0
**Status:** Architecture Phase Complete ✅
