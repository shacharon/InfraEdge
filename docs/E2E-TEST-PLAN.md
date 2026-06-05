# E2E Test Plan

**Date:** 2026-06-05  
**Framework:** Playwright 1.60.0  
**Coverage:** P0 (Critical Path) + P1 (Important Features)

---

## Testing Strategy

### Approach
- **Page Object Model (POM)** — Reusable page objects for maintainability
- **Arrange-Act-Assert (AAA)** — Consistent test structure
- **Independent Tests** — Each test can run in isolation
- **Descriptive Names** — Clear test purpose from name alone

### Test Data Strategy
- Use **mock API** (`json-server`) for consistent test data
- Reset database state before each test run
- Use fixed test user credentials (`alice@example.com`)
- Generate unique task titles with timestamps to avoid conflicts

### RTL Considerations
- All selectors use ARIA labels or data-testid attributes
- Text matching uses Hebrew strings
- Visual regression tests account for RTL layout

---

## Test Environment

### Prerequisites
```bash
# Mock API running on port 3000
npm run api

# Angular app running on port 4200
npm run start

# Or run both together
npm run dev
```

### Configuration
```typescript
// playwright.config.ts
export default defineConfig({
  testDir: './e2e',
  baseURL: 'http://localhost:4200',
  fullyParallel: false, // Run tests sequentially for now
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
})
```

---

## Page Objects

### 1. LoginPage
```typescript
class LoginPage {
  async goto()
  async login(email: string, password: string)
  async expectLoginError()
}
```

### 2. DashboardPage
```typescript
class DashboardPage {
  async expectVisible()
  async clickNewTask()
  async search(term: string)
  async filterByPriority(priority: Priority)
  async clearFilters()
  async expectTaskCount(count: number)
  async logout()
}
```

### 3. TaskFormModal
```typescript
class TaskFormModal {
  async expectVisible()
  async fillForm(title: string, status: Status, priority: Priority)
  async submit()
  async cancel()
  async delete()
  async expectValidationError(field: string)
}
```

### 4. KanbanBoard
```typescript
class KanbanBoard {
  async expectTaskInColumn(title: string, column: Status)
  async clickTask(title: string)
  async deleteTask(title: string)
  async changeTaskStatus(title: string, newStatus: Status)
  async expectTaskCount(column: Status, count: number)
}
```

---

## Test Scenarios

### P0 - Critical Path (Must Have)

#### Test 1: Happy Path - Login to Logout
**Priority:** P0  
**Description:** Verify core user flow works end-to-end  
**Steps:**
1. Navigate to login page
2. Enter valid credentials (alice@example.com / alice123)
3. Click login button
4. Verify redirect to dashboard
5. Verify user avatar/name visible
6. Click new task button
7. Fill task form (title, status, priority)
8. Submit form
9. Verify task appears on board
10. Verify success toast
11. Click user avatar
12. Click logout
13. Verify redirect to login page

**Expected Result:** Full flow completes without errors

**Assertions:**
- Dashboard URL is `/dashboard`
- Task card with title exists
- Toast shows "משימה נוצרה בהצלחה"
- After logout, URL is `/login`

---

#### Test 2: Task CRUD Operations
**Priority:** P0  
**Description:** Verify all CRUD operations work correctly  

**Part A - Create:**
1. Login as alice
2. Click "משימה חדשה"
3. Enter title: "E2E Test Task - [timestamp]"
4. Select status: "לביצוע" (TODO)
5. Select priority: "גבוהה" (HIGH)
6. Click "צור משימה"
7. Verify task appears in TODO column

**Part B - Edit:**
1. Click on the created task
2. Verify modal opens with pre-filled data
3. Change title to "E2E Test Task - Edited"
4. Change priority to "בינונית" (MEDIUM)
5. Click "שמור"
6. Verify changes reflected on card

**Part C - Change Status:**
1. On the task card, click status dropdown
2. Select "בתהליך" (IN_PROGRESS)
3. Verify task moves to "בתהליך" column
4. Verify success toast

**Part D - Delete:**
1. Click on the task
2. Click "מחק" button
3. Verify confirmation dialog appears
4. Click "אישור" to confirm
5. Verify task removed from board
6. Verify success toast

**Expected Result:** All CRUD operations succeed

**Assertions:**
- After create: Task exists in TODO column
- After edit: Title and priority badge updated
- After status change: Task in IN_PROGRESS column
- After delete: Task no longer exists on board

---

### P1 - Important Features

#### Test 3: Priority Filter
**Priority:** P1  
**Description:** Verify priority filtering works correctly  
**Steps:**
1. Login as alice
2. Create 3 tasks with different priorities:
   - Task A: High priority
   - Task B: Medium priority
   - Task C: Low priority
3. Click "עדיפות גבוהה" filter pill
4. Verify only Task A is visible
5. Click "עדיפות בינונית" filter pill
6. Verify only Task B is visible
7. Click "הכל" pill
8. Verify all 3 tasks visible

**Expected Result:** Filter correctly shows/hides tasks by priority

**Assertions:**
- When HIGH filter active: 1 task visible (Task A)
- When MEDIUM filter active: 1 task visible (Task B)
- When "All" active: 3 tasks visible

---

#### Test 4: Search Functionality
**Priority:** P1  
**Description:** Verify search filters tasks by title  
**Steps:**
1. Login as alice
2. Create 3 tasks:
   - "Backend API Integration"
   - "Frontend Dashboard"
   - "Database Schema"
3. In search box, type "Backend"
4. Verify only "Backend API Integration" visible
5. Clear search
6. Type "Dashboard"
7. Verify only "Frontend Dashboard" visible
8. Clear search
9. Verify all 3 tasks visible

**Expected Result:** Search filters in real-time by title

**Assertions:**
- Search "Backend": 1 task visible
- Search "Dashboard": 1 task visible
- Empty search: All tasks visible
- Search is case-insensitive

---

#### Test 5: Form Validation
**Priority:** P1  
**Description:** Verify form validation prevents invalid submissions  
**Steps:**
1. Login as alice
2. Click "משימה חדשה"
3. Leave title empty
4. Click "צור משימה"
5. Verify error message: "שדה חובה"
6. Enter title: "AB" (only 2 chars)
7. Click "צור משימה"
8. Verify error message: "הכותרת חייבת להכיל לפחות 3 תווים"
9. Enter title: "Valid Task Title"
10. Click "צור משימה"
11. Verify form submits successfully

**Expected Result:** Validation prevents submission with invalid data

**Assertions:**
- Submit button disabled when form invalid
- Error messages displayed in Hebrew
- Form submits when valid
- Toast shows success after submit

---

## Test Data

### Test User
```json
{
  "email": "alice@example.com",
  "password": "alice123",
  "id": 1,
  "name": "Alice Johnson"
}
```

### Sample Tasks for Testing
```typescript
const testTasks = [
  {
    title: `E2E Test - High Priority ${Date.now()}`,
    status: 'todo',
    priority: 'high',
    userId: 1
  },
  {
    title: `E2E Test - Medium Priority ${Date.now()}`,
    status: 'in_progress',
    priority: 'medium',
    userId: 1
  },
  {
    title: `E2E Test - Low Priority ${Date.now()}`,
    status: 'done',
    priority: 'low',
    userId: 1
  }
]
```

---

## Selectors Strategy

### Preferred Selector Priority
1. **ARIA labels** — `getByRole('button', { name: 'משימה חדשה' })`
2. **data-testid** — `getByTestId('task-card-123')`
3. **Semantic HTML** — `getByRole('textbox', { name: 'כותרת' })`
4. **CSS classes** — Last resort, fragile

### Example Selectors
```typescript
// Login page
const emailInput = page.getByLabel('דואר אלקטרוני');
const passwordInput = page.getByLabel('סיסמה');
const loginButton = page.getByRole('button', { name: 'התחבר' });

// Dashboard
const newTaskButton = page.getByRole('button', { name: 'משימה חדשה' });
const searchInput = page.getByPlaceholder('חפש משימה...');
const logoutButton = page.getByRole('button', { name: 'התנתק' });

// Task Form
const titleInput = page.getByLabel('כותרת');
const statusSelect = page.getByLabel('סטטוס');
const prioritySelect = page.getByLabel('עדיפות');
const submitButton = page.getByRole('button', { name: 'צור משימה' });

// Kanban Board
const todoColumn = page.locator('[data-column="todo"]');
const taskCard = page.locator('[data-task-title="My Task"]');
```

---

## Assertions Checklist

### Visual Assertions
- [ ] Dashboard loads with correct layout
- [ ] Task cards display with correct styling
- [ ] Modals appear centered on screen
- [ ] Toasts appear in correct corner (top-right in RTL)

### Functional Assertions
- [ ] Login redirects to dashboard
- [ ] Logout redirects to login
- [ ] Tasks appear in correct columns
- [ ] Search filters in real-time
- [ ] Priority filter shows correct tasks
- [ ] Form validation displays errors

### State Assertions
- [ ] Created tasks persist after refresh
- [ ] Session persists across page reloads
- [ ] Task count updates correctly
- [ ] Filter state resets when cleared

### Accessibility Assertions
- [ ] All interactive elements keyboard accessible
- [ ] Focus visible on all elements
- [ ] ARIA labels present on buttons
- [ ] Modal traps focus correctly

---

## Test Execution

### Run All E2E Tests
```bash
# Start dev environment
npm run dev

# In another terminal
npx playwright test

# With UI
npx playwright test --ui

# Specific test file
npx playwright test e2e/happy-path.spec.ts

# Debug mode
npx playwright test --debug
```

### CI/CD Integration
```yaml
# GitHub Actions example
- name: Install Playwright
  run: npx playwright install --with-deps

- name: Start dev server
  run: npm run dev &
  
- name: Wait for server
  run: npx wait-on http://localhost:4200

- name: Run E2E tests
  run: npx playwright test

- name: Upload test results
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
```

---

## Known Issues & Workarounds

### Issue 1: Timing in RTL layouts
**Problem:** Elements may not be immediately visible due to RTL rendering  
**Solution:** Use `waitFor()` with explicit visibility checks

### Issue 2: Toast notifications timing
**Problem:** Toasts auto-dismiss after 3 seconds  
**Solution:** Assert toast presence immediately after action

### Issue 3: Modal animations
**Problem:** Modal may not be interactive during animation  
**Solution:** Wait for modal to be fully visible: `modal.waitFor({ state: 'visible' })`

---

## Success Criteria

### Test Coverage
- ✅ P0 tests: 2/2 implemented
- ✅ P1 tests: 3/3 implemented
- Total: 5 E2E tests

### Pass Rate
- **Target:** 100% pass rate
- **Acceptable:** 95%+ (1 flaky test allowed)

### Execution Time
- **Target:** < 2 minutes for full suite
- **Individual test:** < 30 seconds

### Stability
- **No flaky tests:** Tests should pass consistently
- **Retry strategy:** Max 2 retries on failure
- **Screenshot on failure:** Always capture for debugging

---

## Maintenance

### When to Update Tests
1. **UI changes** — Update selectors/expectations
2. **New features** — Add corresponding E2E tests
3. **API changes** — Update test data/mocks
4. **Bug fixes** — Add regression test

### Test Review Checklist
- [ ] Test has clear, descriptive name
- [ ] Uses Page Object Model for reusability
- [ ] Follows AAA pattern (Arrange-Act-Assert)
- [ ] Has explicit waits (no arbitrary sleeps)
- [ ] Cleans up test data after run
- [ ] Captures screenshot on failure

---

## Summary

This E2E test plan covers the critical user journeys and important features of the InfraEdge task management system. The tests verify:

**Core Functionality:**
- User authentication flow
- Task CRUD operations
- Navigation and routing

**Key Features:**
- Priority-based filtering
- Real-time search
- Form validation

**Quality Attributes:**
- RTL layout correctness
- Accessibility compliance
- Error handling

With these 5 E2E tests, we achieve high confidence that the application works correctly for end users while keeping test execution fast and maintainable.
