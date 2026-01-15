# Facial Attendance System - Backend

FastAPI backend for facial recognition-based attendance system using FaceNet model.

## Features

- 🔐 Face recognition using FaceNet (InceptionResnetV1)
- 👥 Employee management (CRUD operations)
- ✅ Attendance marking with face matching
- 📊 Daily, weekly, and monthly reports
- 🏢 Department-wise statistics
- 🗄️ Supabase database integration

## Tech Stack

- **Framework**: FastAPI
- **Face Recognition**: FaceNet (facenet-pytorch)
- **Face Detection**: MTCNN
- **Database**: Supabase (PostgreSQL)
- **Deep Learning**: PyTorch

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update with your credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
FACE_MATCH_THRESHOLD=0.6
```

### 3. Set Up Supabase Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `database/schema.sql`
4. Run the SQL script to create tables and indexes

### 4. Run the Server

```bash
# Development mode with auto-reload
python main.py

# Or using uvicorn directly
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

### 5. API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

### Employees
- `POST /api/employees/register` - Register new employee with 4-6 face images
- `GET /api/employees` - Get all employees
- `GET /api/employees/{id}` - Get employee details
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Delete employee
- `POST /api/employees/{id}/add-faces` - Add more face images

### Attendance
- `POST /api/attendance/mark` - Mark attendance with face image
- `GET /api/attendance/today` - Get today's attendance
- `GET /api/attendance/date/{date}` - Get attendance for specific date
- `GET /api/attendance/employee/{id}` - Get employee attendance history
- `GET /api/attendance/stats/today` - Get today's statistics
- `GET /api/attendance/stats/date/{date}` - Get statistics for date

### Reports
- `GET /api/reports/daily/{date}` - Daily report
- `GET /api/reports/weekly?start_date={date}` - Weekly report
- `GET /api/reports/monthly?month={month}&year={year}` - Monthly report
- `GET /api/reports/departments?date={date}` - Department-wise stats

## How It Works

### Employee Registration
1. Admin uploads 4-6 face images of employee
2. MTCNN detects faces in each image
3. FaceNet generates 512-dimensional embeddings
4. Embeddings stored in Supabase with employee details

### Attendance Marking
1. Employee captures face image
2. MTCNN detects face
3. FaceNet generates embedding
4. System compares with all stored embeddings
5. If match found (similarity > threshold), attendance marked
6. Prevents duplicate attendance for same day

### Face Matching
- Uses cosine similarity between embeddings
- Default threshold: 0.6 (configurable)
- Compares against all employee embeddings
- Returns best match if above threshold

## Model Details

- **Face Detection**: MTCNN (Multi-task Cascaded Convolutional Networks)
- **Face Recognition**: InceptionResnetV1 (FaceNet)
- **Pre-trained on**: VGGFace2 dataset
- **Embedding Size**: 512 dimensions
- **Device**: Auto-detects CUDA/CPU

## Deployment

### Recommended Platforms

1. **Railway** (Easiest)
   - Connect GitHub repo
   - Add environment variables
   - Deploy automatically

2. **Render**
   - Similar to Railway
   - Free tier available

3. **AWS/DigitalOcean** (Production)
   - More control
   - Requires more setup

### Deployment Steps (Railway Example)

1. Push code to GitHub
2. Create new project on Railway
3. Connect GitHub repo
4. Add environment variables
5. Railway will auto-detect Python and deploy

## Performance

- Face detection: ~100-200ms
- Embedding generation: ~50-100ms
- Face matching: ~10-50ms (depends on number of employees)
- Total attendance marking: ~200-400ms

## Security Notes

- Use HTTPS in production
- Implement proper authentication
- Restrict CORS origins
- Use service role key for admin operations
- Enable RLS policies in Supabase

## Troubleshooting

### CUDA Issues
If you have GPU but getting CPU warnings:
```bash
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
```

### Face Not Detected
- Ensure good lighting
- Face should be clearly visible
- Image resolution should be adequate

### Low Confidence Scores
- Add more face images during registration
- Ensure consistent lighting conditions
- Adjust threshold in `.env`

## License

MIT
