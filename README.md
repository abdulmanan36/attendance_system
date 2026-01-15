# Facial Attendance System

A complete facial recognition-based attendance system with employee interface and admin dashboard.

## Features

✅ **Face Recognition** - FaceNet model for accurate face matching  
✅ **Employee Management** - Register, update, delete employees  
✅ **Attendance Tracking** - One-click attendance marking with face scan  
✅ **Real-time Dashboard** - Live attendance statistics  
✅ **Reports** - Daily, weekly, and monthly attendance reports  
✅ **Department Analytics** - Department-wise attendance breakdown  
✅ **Duplicate Prevention** - One attendance per employee per day  

## Tech Stack

**Backend:**
- FastAPI (Python)
- FaceNet (face recognition)
- PyTorch
- Supabase (PostgreSQL)

**Frontend:**
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Radix UI

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- Supabase account

### 1. Database Setup
```sql
-- Run backend/database/schema.sql in Supabase SQL Editor
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python main.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
# Create .env.local with: NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

### 4. Open Browser
- Employee Screen: http://localhost:3000
- Admin Panel: http://localhost:3000/admin
- API Docs: http://localhost:8000/docs

## Detailed Setup

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for complete step-by-step instructions.

## How It Works

1. **Employee Registration**: Admin registers employees with 4-6 face images
2. **Face Embedding**: FaceNet generates 512-dimensional embeddings
3. **Attendance Marking**: Employee captures face → system matches → marks attendance
4. **Reports**: View daily/weekly/monthly attendance statistics

## Screenshots

### Employee Screen
- Mark attendance with face scan
- View today's attendance records
- Real-time statistics

### Admin Dashboard
- Employee management
- Attendance reports
- Department analytics

## API Endpoints

### Attendance
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/today` - Today's records
- `GET /api/attendance/stats/today` - Statistics

### Employees
- `POST /api/employees/register` - Register employee
- `GET /api/employees` - List employees
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Delete employee

### Reports
- `GET /api/reports/daily/{date}` - Daily report
- `GET /api/reports/weekly` - Weekly report
- `GET /api/reports/monthly` - Monthly report

Full API documentation: http://localhost:8000/docs

## Deployment

### Backend (Railway - Recommended)
1. Push code to GitHub
2. Create Railway project
3. Connect repository
4. Add environment variables
5. Deploy

### Frontend (Vercel)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variable: `NEXT_PUBLIC_API_URL`
4. Deploy

## Configuration

### Backend (.env)
```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
FACE_MATCH_THRESHOLD=0.6
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Face Recognition

- **Model**: FaceNet (InceptionResnetV1)
- **Detection**: MTCNN
- **Embedding Size**: 512 dimensions
- **Similarity**: Cosine similarity
- **Threshold**: 0.6 (configurable)

## Database Schema

### employees
- id, name, email, department, position
- created_at, updated_at

### face_embeddings
- id, employee_id, embedding (JSONB)
- created_at

### attendance_records
- id, employee_id, check_in_time, status, date
- confidence_score, created_at

## Performance

- Face detection: ~100-200ms
- Embedding generation: ~50-100ms
- Face matching: ~10-50ms
- **Total**: ~200-400ms per attendance mark

## Security

- CORS configured for frontend
- Row Level Security (RLS) in Supabase
- Environment variables for credentials
- HTTPS recommended for production

## Troubleshooting

### "No face detected"
- Ensure good lighting
- Face clearly visible
- Camera permissions granted

### "Face not recognized"
- Register with more images
- Check lighting consistency
- Lower threshold in config

### Backend not starting
- Check Python version (3.9+)
- Verify all dependencies installed
- Check port 8000 availability

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for more solutions.

## Future Enhancements

- [ ] Check-out functionality
- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Leave management
- [ ] Shift scheduling
- [ ] Geolocation verification
- [ ] Multiple camera support

## License

MIT

## Support

For issues and questions, check the setup guide or create an issue.

---

**Note**: This system is for check-in only. All employees who check in are marked as "present" regardless of time.
# attendance_system
