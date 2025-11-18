# Flipr Project

A full-stack web application with Django backend and React frontend.

## 🚀 Quick Start

### Option 1: Double-click to start (Easiest)

Simply double-click `START_PROJECT.bat` in the flipr folder. This will:

- Open 2 terminal windows (backend and frontend)
- Start both servers automatically
- Show clickable links in the terminal

### Option 2: Manual start

**Terminal 1 - Backend:**

```bash
cd flipr/backend
python manage.py runserver
```

**Terminal 2 - Frontend:**

```bash
cd flipr/frontend
npm run dev
```

## 🔗 Access the Application

Once both servers are running:

- **Login Page:** http://localhost:5173/admin
- **Signup Page:** http://localhost:5173/admin/signup
- **Landing Page:** http://localhost:5173/home
- **Backend API:** http://localhost:8000/api/

## 👤 Login Credentials

Existing admin users:

- Username: `hp` or `hi`
- Or create a new account via the signup page

## 📁 Project Structure

```
flipr/
├── backend/          # Django REST API
│   ├── config/       # Django settings
│   ├── core/         # Main app (models, views, serializers)
│   └── manage.py     # Django management script
├── frontend/         # React + Vite + TypeScript
│   ├── src/
│   │   ├── pages/    # Page components
│   │   ├── components/ # Reusable components
│   │   └── contexts/ # React contexts (Auth)
│   └── package.json
└── START_PROJECT.bat # Quick start script
```

## 🛠️ Features

- ✅ Admin authentication (login/signup)
- ✅ Projects management
- ✅ Clients management
- ✅ Contact form submissions
- ✅ Newsletter subscriptions
- ✅ Image uploads
- ✅ Session-based authentication
- ✅ CORS configured for development

## 📝 Development

**Backend (Django):**

- Python 3.8+
- Django 5.2.8
- Django REST Framework
- SQLite database

**Frontend (React):**

- Node.js 20.18+
- React 18
- TypeScript
- Vite
- Tailwind CSS

## 🔧 Troubleshooting

**Backend not starting?**

- Make sure Python is installed
- Install dependencies: `pip install -r backend/requirements.txt`

**Frontend not starting?**

- Make sure Node.js is installed
- Install dependencies: `npm install` in frontend folder

**Can't login?**

- Make sure backend is running on port 8000
- Check browser console (F12) for errors
- Try creating a new account via signup

## 📚 More Info

See `SETUP_GUIDE.md` and `TROUBLESHOOTING.md` for detailed instructions.
