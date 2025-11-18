# Troubleshooting Guide

## Issue: Nothing is being displayed

### Fixed Issues:
1. ✅ TypeScript import error in AuthContext.tsx
2. ✅ BrowserRouter placement issue (moved to main.tsx)

### Steps to Verify Everything Works:

#### 1. Check Backend is Running
```powershell
# Terminal 1 - Backend
cd C:\Users\HP\Desktop\flipr\backend
.\venv\Scripts\activate
python manage.py runserver
```
- Should see: `Starting development server at http://127.0.0.1:8000/`
- Test: Open http://localhost:8000/api/projects/ in browser
- Should see: `[]` (empty array) or list of projects

#### 2. Check Frontend is Running
```powershell
# Terminal 2 - Frontend
cd C:\Users\HP\Desktop\flipr\frontend
npm run dev
```
- Should see: `Local: http://localhost:5173/`
- Open http://localhost:5173/ in browser

#### 3. Check Browser Console
- Press `F12` to open Developer Tools
- Go to "Console" tab
- Look for any red error messages
- Common issues:
  - CORS errors → Backend not running or CORS misconfigured
  - 404 errors → API endpoint not found
  - Network errors → Backend not accessible

#### 4. Check Network Tab
- Press `F12` → "Network" tab
- Refresh the page
- Look for failed requests (red)
- Check if `/api/projects/` request succeeds

#### 5. Verify Files Are Correct

**Check main.tsx:**
```typescript
// Should have BrowserRouter wrapping AuthProvider
<BrowserRouter>
  <AuthProvider>
    <App />
  </AuthProvider>
</BrowserRouter>
```

**Check App.tsx:**
```typescript
// Should NOT have BrowserRouter (it's in main.tsx now)
<Routes>
  <Route path="/" element={<LandingPage />} />
  ...
</Routes>
```

#### 6. Clear Browser Cache
- Press `Ctrl + Shift + Delete`
- Clear cached images and files
- Or use `Ctrl + F5` to hard refresh

#### 7. Check Environment Variables
- Verify `.env` file exists in `frontend/` folder
- Should contain: `VITE_API_BASE_URL=http://localhost:8000/api`
- **Important:** Restart dev server after creating/editing `.env`

#### 8. Rebuild if Needed
```powershell
cd frontend
npm run build
# Check for errors
npm run dev
```

## Common Error Messages

### "Cannot GET /"
- **Cause:** Backend not running
- **Fix:** Start Django server

### "Failed to fetch"
- **Cause:** Backend not accessible or CORS issue
- **Fix:** Check backend is running, verify CORS settings

### "Loading..." stuck forever
- **Cause:** API call failing silently
- **Fix:** Check browser console for errors, verify backend is running

### Blank white page
- **Cause:** JavaScript error preventing render
- **Fix:** Check browser console for errors, verify all imports are correct

### "useNavigate() may be used only in the context of a Router component"
- **Cause:** useNavigate used outside BrowserRouter
- **Fix:** ✅ Already fixed - BrowserRouter is now in main.tsx

## Quick Test Checklist

1. ✅ Backend running on http://localhost:8000
2. ✅ Frontend running on http://localhost:5173
3. ✅ No errors in browser console
4. ✅ API endpoint accessible: http://localhost:8000/api/projects/
5. ✅ Landing page loads: http://localhost:5173/
6. ✅ Admin login page loads: http://localhost:5173/admin

## Still Not Working?

1. **Check terminal output** for both backend and frontend
2. **Check browser console** (F12) for JavaScript errors
3. **Check network tab** (F12) for failed API calls
4. **Verify both servers are running** in separate terminals
5. **Try incognito/private window** to rule out cache issues

## Need Help?

Share:
- Browser console errors (F12 → Console)
- Network tab errors (F12 → Network)
- Terminal output from both servers
- What URL you're trying to access





