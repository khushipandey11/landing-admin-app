# Flipr Project - Setup & Run Guide

## Prerequisites
- Python 3.8+ installed
- Node.js 20.19+ installed
- npm installed

---

## Step 1: Start the Backend (Django)

### Open Terminal 1 (Backend)

1. **Navigate to backend directory:**
   ```powershell
   cd C:\Users\HP\Desktop\flipr\backend
   ```

2. **Activate virtual environment:**
   ```powershell
   .\venv\Scripts\activate
   ```
   You should see `(venv)` in your prompt.

3. **Run migrations (if not already done):**
   ```powershell
   python manage.py migrate
   ```

4. **Start Django development server:**
   ```powershell
   python manage.py runserver
   ```

5. **Verify backend is running:**
   - You should see: `Starting development server at http://127.0.0.1:8000/`
   - Open browser: http://localhost:8000/api/projects/
   - You should see: `[]` (empty array) - this means the API is working!

**✅ Backend is now running on http://localhost:8000**

---

## Step 2: Start the Frontend (React + Vite)

### Open Terminal 2 (Frontend)

1. **Navigate to frontend directory:**
   ```powershell
   cd C:\Users\HP\Desktop\flipr\frontend
   ```

2. **Install dependencies (if not already done):**
   ```powershell
   npm install
   ```

3. **Start Vite development server:**
   ```powershell
   npm run dev
   ```

4. **Verify frontend is running:**
   - You should see: `Local: http://localhost:5173/`
   - The terminal will show the local URL

**✅ Frontend is now running on http://localhost:5173**

---

## Step 3: Test the Application

### Test 1: Landing Page - Projects Section

1. **Open browser:** http://localhost:5173/
2. **Check "Our Projects" section:**
   - Should show "Loading projects..." initially
   - Then show empty state: "No projects found. Add some projects from the admin panel!"
   - This is expected if no projects exist yet

### Test 2: Admin Panel - Add a Project

1. **Navigate to admin dashboard:**
   - Go to: http://localhost:5173/admin/dashboard
   - Click on "Projects Management" card

2. **Add a new project:**
   - Click "Add New Project" button
   - Fill in the form:
     - **Name:** "My First Project"
     - **Description:** "This is a test project description"
     - **Image:** Select any image file (JPG, PNG, etc.)
   - Click "Save Project"

3. **Verify project was created:**
   - The project should appear in the list
   - You should see the project image, name, and description

### Test 3: Verify Landing Page Updates

1. **Go back to landing page:** http://localhost:5173/
2. **Check "Our Projects" section:**
   - Your newly created project should now appear!
   - Image should be visible
   - Name and description should display
   - "Read More" button should be visible

### Test 4: Edit a Project

1. **Go to admin projects:** http://localhost:5173/admin/dashboard/projects
2. **Click "Edit" on any project**
3. **Update the name or description**
4. **Click "Save Project"**
5. **Verify changes on landing page**

### Test 5: Delete a Project

1. **Go to admin projects:** http://localhost:5173/admin/dashboard/projects
2. **Click "Delete" on any project**
3. **Confirm deletion**
4. **Verify it's removed from landing page**

---

## Step 4: Verify API Endpoints (Optional)

You can test the API directly using these URLs:

1. **List all projects:**
   - GET: http://localhost:8000/api/projects/
   - Should return JSON array of projects

2. **Get single project:**
   - GET: http://localhost:8000/api/projects/1/
   - Replace `1` with actual project ID

3. **View media files:**
   - If a project has image at `projects/image.jpg`
   - Access: http://localhost:8000/media/projects/image.jpg

---

## Troubleshooting

### Backend Issues

**Problem:** `ModuleNotFoundError` or import errors
- **Solution:** Make sure virtual environment is activated: `.\venv\Scripts\activate`
- **Solution:** Reinstall dependencies: `pip install -r requirements.txt`

**Problem:** `Port 8000 already in use`
- **Solution:** Stop other Django servers or use different port: `python manage.py runserver 8001`

**Problem:** CORS errors in browser console
- **Solution:** Already fixed! CORS is configured to allow all origins in development mode

### Frontend Issues

**Problem:** `Cannot find module` errors
- **Solution:** Run `npm install` in frontend directory

**Problem:** API calls failing
- **Solution:** Check that backend is running on http://localhost:8000
- **Solution:** Verify `.env` file exists in frontend folder with: `VITE_API_BASE_URL=http://localhost:8000/api`
- **Solution:** Restart Vite dev server after creating/editing `.env` file

**Problem:** Images not loading
- **Solution:** Check browser console for 404 errors
- **Solution:** Verify Django is serving media files (should work automatically in DEBUG mode)

---

## Quick Reference

### Backend Commands
```powershell
cd backend
.\venv\Scripts\activate
python manage.py migrate          # Run migrations
python manage.py runserver        # Start server
python manage.py createsuperuser  # Create admin user (optional)
```

### Frontend Commands
```powershell
cd frontend
npm install                       # Install dependencies
npm run dev                       # Start dev server
npm run build                     # Build for production
npm run lint                      # Check code quality
```

### Important URLs
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000/api
- **Backend Admin:** http://localhost:8000/admin (Django admin)
- **Projects API:** http://localhost:8000/api/projects/
- **Admin Dashboard:** http://localhost:5173/admin/dashboard
- **Projects Management:** http://localhost:5173/admin/dashboard/projects

---

## Next Steps

Once everything is working:
1. ✅ Projects feature is complete
2. ⏭️ Implement Clients feature (similar pattern)
3. ⏭️ Implement Contact Form feature
4. ⏭️ Implement Newsletter feature
5. ⏭️ Add authentication for admin panel

---

**Happy Coding! 🚀**





