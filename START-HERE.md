# 🚀 Quick Start Guide

## Start the Application

### Option 1: Start Everything (Recommended)
```bash
npm run dev
```
This starts both:
- Angular dev server on `http://localhost:4200`
- JSON Server API on `http://localhost:3000`

### Option 2: Start Separately
```bash
# Terminal 1 - Start API
npm run api

# Terminal 2 - Start Angular
npm start
```

---

## Login Credentials

**Alice (8 tasks)**
- Email: `alice@example.com`
- Password: `alice123`

**Bob (0 tasks)**
- Email: `bob@example.com`  
- Password: `bob123`

---

## What You'll See

1. **Login Page** (`/login`)
   - Hebrew login form
   - Demo credential buttons
   - Validation

2. **Dashboard** (`/dashboard`)
   - Header with user name & logout
   - Priority filter (גבוהה / בינונית / נמוכה)
   - 3-column Kanban board:
     - לביצוע (To Do)
     - בתהליך (In Progress)
     - הושלם (Done)
   - "הוסף משימה" button

3. **Features**
   - Click task card to edit
   - Create new tasks
   - Change status & priority
   - Delete tasks
   - Filter by priority
   - Toast notifications
   - RTL Hebrew interface

---

## Troubleshooting

### No UI / Blank Screen?
1. Make sure both servers are running (`npm run dev`)
2. Check browser console for errors
3. Try `http://localhost:4200` directly

### Tailwind Styles Not Working?
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Port Already in Use?
- Angular: Change port in `angular.json`
- API: Change port in `package.json` scripts

---

## Project Structure

```
src/
├── app/
│   ├── core/          # Services, guards, interceptors
│   ├── shared/        # Reusable components (toast, spinner, etc.)
│   ├── features/
│   │   ├── auth/      # Login
│   │   └── dashboard/ # Kanban board
│   └── app.ts         # Root component
├── environments/      # API URLs
└── styles.css         # Tailwind + global styles
```

---

## Next Steps

1. **Run the app**: `npm run dev`
2. **Login**: Use Alice or Bob credentials
3. **Create tasks**: Click "הוסף משימה"
4. **Test features**: Edit, delete, filter, move tasks

---

**Need help?** Check the main [README.md](./README.md) for full documentation.
