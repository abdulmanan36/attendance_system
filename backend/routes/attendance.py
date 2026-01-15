from fastapi import APIRouter, HTTPException, status
from typing import List
from datetime import datetime, date, timedelta
import uuid

from schemas.attendance import (
    AttendanceMarkRequest,
    AttendanceRecord,
    AttendanceResponse,
    IdentifyResponse,
    AttendanceStats
)
from database.supabase_client import db
from models.face_recognition import face_model
from utils.image_processing import validate_base64_image
from config import get_settings

router = APIRouter(prefix="/api/attendance", tags=["attendance"])
settings = get_settings()


@router.post("/identify", response_model=IdentifyResponse)
async def identify_employee(request: AttendanceMarkRequest):
    """
    Identify employee from face image without marking attendance
    """
    try:
        # Validate image
        is_valid, error_msg = validate_base64_image(request.image)
        if not is_valid:
            return IdentifyResponse(
                success=False,
                message=f"Invalid image: {error_msg}"
            )
        
        # Generate embedding
        query_embedding, error_msg = face_model.process_image_to_embedding(request.image)
        if query_embedding is None:
            return IdentifyResponse(
                success=False,
                message=error_msg
            )
        
        # Get all stored embeddings
        all_embeddings = await db.get_all_embeddings()
        if not all_embeddings:
            return IdentifyResponse(
                success=False,
                message="No registered employees found"
            )
        
        # Find match
        employee_id, confidence = face_model.find_best_match(
            query_embedding,
            all_embeddings,
            threshold=settings.face_match_threshold
        )
        
        if employee_id is None:
            return IdentifyResponse(
                success=False,
                message=f"Face not recognized",
                confidence_score=confidence
            )
        
        # Get employee details
        employee = await db.get_employee(employee_id)
        if not employee:
            return IdentifyResponse(
                success=False,
                message="Employee record not found"
            )
            
        # Check if already marked
        today = date.today().isoformat()
        already_marked = await db.check_attendance_exists(employee_id, today)
        
        return IdentifyResponse(
            success=True,
            message="Employee identified",
            employee_id=employee["id"],
            employee_name=employee["name"],
            department=employee["department"],
            position=employee["position"],
            confidence_score=confidence,
            already_marked=already_marked
        )

    except Exception as e:
        print(f"Error identifying employee: {e}")
        return IdentifyResponse(
            success=False,
            message=f"Error processing image: {str(e)}"
        )


@router.post("/mark", response_model=AttendanceResponse)
async def mark_attendance(request: AttendanceMarkRequest):
    """
    Mark attendance using face recognition
    
    - Validates face image
    - Generates face embedding
    - Matches against stored employee embeddings
    - Creates attendance record if match found
    - Prevents duplicate attendance for the same day
    """
    try:
        # Validate image
        is_valid, error_msg = validate_base64_image(request.image)
        if not is_valid:
            return AttendanceResponse(
                success=False,
                message=f"Invalid image: {error_msg}"
            )
        
        # Generate embedding from captured image
        query_embedding, error_msg = face_model.process_image_to_embedding(request.image)
        if query_embedding is None:
            return AttendanceResponse(
                success=False,
                message=error_msg
            )
        
        # Get all stored embeddings
        all_embeddings = await db.get_all_embeddings()
        if not all_embeddings:
            return AttendanceResponse(
                success=False,
                message="No registered employees found. Please register first."
            )
        
        # Find best match
        employee_id, confidence = face_model.find_best_match(
            query_embedding,
            all_embeddings,
            threshold=settings.face_match_threshold
        )
        
        if employee_id is None:
            return AttendanceResponse(
                success=False,
                message=f"Face not recognized. Confidence: {confidence:.2f}"
            )
        
        # Get employee details
        employee = await db.get_employee(employee_id)
        if not employee:
            return AttendanceResponse(
                success=False,
                message="Employee record not found"
            )
        
        # Check if already marked today
        today = date.today().isoformat()
        already_marked = await db.check_attendance_exists(employee_id, today)
        if already_marked:
            return AttendanceResponse(
                success=False,
                message=f"Attendance already marked for {employee['name']} today"
            )
        
        # Create attendance record
        now = datetime.now()
        check_in_time = now.strftime("%I:%M %p")
        
        # Status is always "present" since we removed time-based late marking
        attendance_status = "present"
        
        attendance_data = {
            "id": str(uuid.uuid4()),
            "employee_id": employee_id,
            "check_in_time": now.isoformat(),
            "status": attendance_status,
            "date": today,
            "confidence_score": confidence,
            "created_at": now.isoformat()
        }
        
        created_record = await db.create_attendance_record(attendance_data)
        if not created_record:
            return AttendanceResponse(
                success=False,
                message="Failed to create attendance record"
            )
        
        return AttendanceResponse(
            success=True,
            message=f"Attendance marked successfully for {employee['name']}",
            employee_id=employee_id,
            employee_name=employee["name"],
            check_in_time=check_in_time,
            status=attendance_status,
            confidence_score=confidence
        )
    
    except Exception as e:
        print(f"Error marking attendance: {e}")
        return AttendanceResponse(
            success=False,
            message=f"Error processing attendance: {str(e)}"
        )


@router.get("/today", response_model=List[AttendanceRecord])
async def get_today_attendance():
    """Get all attendance records for today"""
    try:
        today = date.today().isoformat()
        records = await db.get_attendance_by_date(today)
        
        result = []
        for record in records:
            employee = record.get("employees", {})
            check_in_dt = datetime.fromisoformat(record["check_in_time"])
            
            result.append(
                AttendanceRecord(
                    id=record["id"],
                    employee_id=record["employee_id"],
                    employee_name=employee.get("name", "Unknown"),
                    department=employee.get("department", "Unknown"),
                    check_in_time=check_in_dt.strftime("%I:%M %p"),
                    status=record["status"],
                    date=record["date"],
                    confidence_score=record["confidence_score"]
                )
            )
        
        return result
    
    except Exception as e:
        print(f"Error fetching today's attendance: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch attendance records"
        )


@router.get("/date/{date_str}", response_model=List[AttendanceRecord])
async def get_attendance_by_date(date_str: str):
    """Get attendance records for a specific date (YYYY-MM-DD)"""
    try:
        # Validate date format
        try:
            datetime.strptime(date_str, "%Y-%m-%d")
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date format. Use YYYY-MM-DD"
            )
        
        records = await db.get_attendance_by_date(date_str)
        
        result = []
        for record in records:
            employee = record.get("employees", {})
            check_in_dt = datetime.fromisoformat(record["check_in_time"])
            
            result.append(
                AttendanceRecord(
                    id=record["id"],
                    employee_id=record["employee_id"],
                    employee_name=employee.get("name", "Unknown"),
                    department=employee.get("department", "Unknown"),
                    check_in_time=check_in_dt.strftime("%I:%M %p"),
                    status=record["status"],
                    date=record["date"],
                    confidence_score=record["confidence_score"]
                )
            )
        
        return result
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching attendance: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch attendance records"
        )


@router.get("/employee/{employee_id}", response_model=List[AttendanceRecord])
async def get_employee_attendance(employee_id: str, limit: int = 30):
    """Get attendance history for a specific employee"""
    try:
        # Check if employee exists
        employee = await db.get_employee(employee_id)
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        records = await db.get_employee_attendance(employee_id, limit)
        
        result = []
        for record in records:
            check_in_dt = datetime.fromisoformat(record["check_in_time"])
            
            result.append(
                AttendanceRecord(
                    id=record["id"],
                    employee_id=record["employee_id"],
                    employee_name=employee["name"],
                    department=employee["department"],
                    check_in_time=check_in_dt.strftime("%I:%M %p"),
                    status=record["status"],
                    date=record["date"],
                    confidence_score=record["confidence_score"]
                )
            )
        
        return result
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching employee attendance: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch employee attendance"
        )


@router.get("/stats/today", response_model=AttendanceStats)
async def get_today_stats():
    """Get attendance statistics for today"""
    try:
        today = date.today().isoformat()
        stats = await db.get_attendance_stats(today)
        
        return AttendanceStats(**stats)
    
    except Exception as e:
        print(f"Error fetching today's stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch attendance statistics"
        )


@router.get("/stats/date/{date_str}", response_model=AttendanceStats)
async def get_date_stats(date_str: str):
    """Get attendance statistics for a specific date"""
    try:
        # Validate date format
        try:
            datetime.strptime(date_str, "%Y-%m-%d")
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date format. Use YYYY-MM-DD"
            )
        
        stats = await db.get_attendance_stats(date_str)
        
        return AttendanceStats(**stats)
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch attendance statistics"
        )
