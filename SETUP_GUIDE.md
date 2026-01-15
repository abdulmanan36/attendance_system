# Facial Attendance System - Complete Setup Guide

This guide will help you set up and run the complete facial attendance system locally.

## Prerequisites

- **Python 3.9+** installed
- **Node.js 18+** and npm/pnpm installed
- **Supabase account** (free tier works)

## Part 1: Database Setup (Supabase)

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign in or create an account
3. Create a new project
4. Wait for the project to be ready

### Step 2: Run Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `backend/database/schema.sql`
4. Paste into the SQL editor
5. Click **Run** to create all tables

### Step 3: Get Your Credentials

1. Go to **Project Settings** → **API**
2. Copy your **Project URL** (looks like: `https://xxxxx.supabase.co`)
3. Copy your **anon/public key** (starts with `eyJ...`)

## Part 2: Backend Setup (FastAPI)

### Step 1: Navigate to Backend Directory

```bash
cd "C:\Users\LAPTOP STORE\Downloads\Attendance system\backend"
```

### Step 2: Create Virtual Environment

```bash
python -m venv venv
```

### Step 3: Activate Virtual Environment

```bash
# On Windows
.\venv\Scripts\activate

# You should see (venv) in your terminal
```

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

**Note**: This will download PyTorch and face recognition models (~1-2 GB). It may take 5-10 minutes.

### Step 5: Configure Environment Variables

The `.env` file is already created with your credentials:
```
SUPABASE_URL=https://juratcfsxfinarttcetv.supabase.co
SUPABASE_KEY=sb_publishable_pAvbnNBmAV-GGoXetPjxiQ_VDQh_1zs
FACE_MATCH_THRESHOLD=0.6
```

### Step 6: Run the Backend Server

```bash
python main.py
```

You should see:
```
==================================================
Starting Facial Attendance System API
==================================================
Face recognition model loaded on device: cpu (or cuda)
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Keep this terminal open!** The backend must be running.

Test it by visiting: http://localhost:8000/docs

## Part 3: Frontend Setup (Next.js)

### Step 1: Open New Terminal

Keep the backend terminal running and open a **new terminal**.

### Step 2: Navigate to Frontend Directory

```bash
cd "C:\Users\LAPTOP STORE\Downloads\Attendance system\frontend"
```

### Step 3: Create Environment File

Create a file named `.env.local` with:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Note**: The `.env.local` file is gitignored, so you need to create it manually.

### Step 4: Install Dependencies

```bash
npm install
# or
pnpm install
```

### Step 5: Run the Frontend

```bash
npm run dev
# or
pnpm dev
```

You should see:
```
  ▲ Next.js 16.0.10
  - Local:        http://localhost:3000
```

### Step 6: Open in Browser

Visit: http://localhost:3000

## Part 4: Testing the System

### Test 1: Register an Employee

1. Click **Admin Panel** button
2. Navigate to **Employees** (if available) or use the API docs
3. Go to http://localhost:8000/docs
4. Find `POST /api/employees/register`
5. Click **Try it out**
6. Use this test data:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "department": "Engineering",
  "position": "Developer",
  "face_images": [
    "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  ]
}
```

**Note**: You need real base64-encoded face images. You can:
- Use the frontend camera modal to capture images
- Or use an online tool to convert your photos to base64

### Test 2: Mark Attendance

1. Go back to http://localhost:3000
2. Click **Mark Attendance** button
3. Allow camera access
4. Position your face in the circle
5. Click **Capture**
6. Wait for face recognition processing
7. You should see a success or failure message

### Test 3: View Attendance

1. The attendance table should update automatically
2. Check the stats cards (Marked Today, Present, Absent)
3. Verify the data matches what's in Supabase

## Common Issues & Solutions

### Issue: "Failed to fetch attendance data"

**Solution**: Make sure the backend is running on port 8000.

```bash
# Check if backend is running
curl http://localhost:8000/health
```

### Issue: "No face detected in image"

**Solutions**:
- Ensure good lighting
- Face should be clearly visible
- Try moving closer to the camera
- Make sure camera permissions are granted

### Issue: "Face not recognized"

**Solutions**:
- Make sure you've registered with face images first
- Try registering with more images (up to 6)
- Ensure consistent lighting between registration and attendance
- Lower the threshold in `.env`: `FACE_MATCH_THRESHOLD=0.5`

### Issue: PyTorch/CUDA errors

**Solution**: If you have a GPU but getting errors:

```bash
pip uninstall torch torchvision
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
```

For CPU-only:
```bash
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
```

### Issue: Port already in use

**Backend (8000)**:
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Frontend (3000)**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## API Endpoints Reference

### Attendance
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/today` - Today's records
- `GET /api/attendance/stats/today` - Today's stats

### Employees
- `POST /api/employees/register` - Register employee
- `GET /api/employees` - List all employees
- `GET /api/employees/{id}` - Get employee details
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Delete employee

### Reports
- `GET /api/reports/daily/{date}` - Daily report
- `GET /api/reports/weekly` - Weekly report
- `GET /api/reports/monthly` - Monthly report
- `GET /api/reports/departments` - Department stats

Full API documentation: http://localhost:8000/docs

## Next Steps

1. **Register Multiple Employees**: Use the API or create a registration page
2. **Test Face Recognition**: Mark attendance for different employees
3. **View Reports**: Check daily/weekly/monthly reports
4. **Customize**: Adjust face match threshold, add more features

## Deployment (Later)

When you're ready to deploy:

### Backend Options:
1. **Railway** (Recommended) - Easiest deployment
2. **Render** - Good free tier
3. **AWS/DigitalOcean** - More control

### Frontend:
- Already configured for **Vercel** deployment
- Just connect your GitHub repo to Vercel

### Environment Variables for Production:
- Update `NEXT_PUBLIC_API_URL` to your deployed backend URL
- Keep Supabase credentials the same

## Support

If you encounter issues:
1. Check the terminal logs (both backend and frontend)
2. Check browser console (F12)
3. Verify Supabase tables were created correctly
4. Ensure all environment variables are set

## File Structure

```
Attendance system/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── config.py            # Configuration
│   ├── requirements.txt     # Python dependencies
│   ├── .env                 # Environment variables
│   ├── database/
│   │   ├── schema.sql       # Database schema
│   │   └── supabase_client.py
│   ├── models/
│   │   └── face_recognition.py  # FaceNet model
│   ├── routes/
│   │   ├── employees.py
│   │   ├── attendance.py
│   │   └── reports.py
│   └── schemas/
│       ├── employee.py
│       └── attendance.py
└── frontend/
    ├── app/
    │   ├── page.tsx         # Employee screen
    │   └── admin/           # Admin pages
    ├── components/
    │   ├── camera-modal.tsx
    │   └── attendance-table.tsx
    ├── lib/
    │   └── api.ts           # API client
    └── .env.local           # Frontend env (create this!)
```
