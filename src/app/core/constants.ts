/**
 * Application Constants
 * Centralized constants for API endpoints, status values, and app configuration
 * Note: API base URL is in environment files (environment.ts / environment.prod.ts)
 */

// API Endpoints (paths only, combine with environment.apiUrl)
export const API_ENDPOINTS = {
  users: '/users',
  tasks: '/tasks',
} as const;

// Task Status Values
export const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in-progress',
  DONE: 'done',
} as const;

export type TaskStatus = typeof TASK_STATUS[keyof typeof TASK_STATUS];

// Task Priority Values
export const PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const;

export type Priority = typeof PRIORITY[keyof typeof PRIORITY];

// Toast Types
export const TOAST_TYPE = {
  SUCCESS: 'success',
  ERROR: 'error',
  INFO: 'info',
  WARNING: 'warning',
} as const;

export type ToastType = typeof TOAST_TYPE[keyof typeof TOAST_TYPE];

// Toast Duration (milliseconds)
export const TOAST_DURATION = 3000;

// Session Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  CURRENT_USER: 'current_user',
} as const;

// Column Titles (Hebrew)
export const COLUMN_TITLES = {
  [TASK_STATUS.TODO]: 'לעשות',
  [TASK_STATUS.IN_PROGRESS]: 'בתהליך',
  [TASK_STATUS.DONE]: 'הושלם',
} as const;

// Board UI Labels (Hebrew)
export const BOARD_LABELS = {
  TITLE: 'לוח',
  NEW_TASK: 'משימה חדשה',
  SEARCH_PLACEHOLDER: 'חיפוש משימות...',
  FILTER_LABEL: 'עדיפות',
  FILTER_ALL: 'הכל',
} as const;

// Priority Labels (Hebrew)
export const PRIORITY_LABELS = {
  [PRIORITY.LOW]: 'נמוכה',
  [PRIORITY.MEDIUM]: 'בינונית',
  [PRIORITY.HIGH]: 'גבוהה',
} as const;

// Empty State Messages (Hebrew)
export const EMPTY_STATE_MESSAGES = {
  NO_TASKS_IN_COLUMN: 'אין משימות בעמודה זו',
  NO_TASKS_FOUND: 'לא נמצאו משימות',
  NO_TASKS_FOR_FILTER: 'אין משימות בעדיפות זו',
} as const;

// Error Messages (Hebrew)
export const ERROR_MESSAGES = {
  LOGIN_FAILED: 'התחברות נכשלה. אנא בדוק את פרטי ההתחברות',
  NETWORK_ERROR: 'שגיאת רשת. אנא בדוק את החיבור לאינטרנט',
  TASK_CREATE_FAILED: 'יצירת משימה נכשלה',
  TASK_UPDATE_FAILED: 'עדכון משימה נכשל',
  TASK_DELETE_FAILED: 'מחיקת משימה נכשלה',
  GENERIC_ERROR: 'אירעה שגיאה. אנא נסה שוב',
} as const;

// Success Messages (Hebrew)
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'התחברת בהצלחה',
  TASK_CREATED: 'משימה נוצרה בהצלחה',
  TASK_UPDATED: 'משימה עודכנה בהצלחה',
  TASK_DELETED: 'משימה נמחקה בהצלחה',
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;
