from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date


class AttendanceMarkRequest(BaseModel):
    """Schema for marking attendance with face image"""
    image: str = Field(..., description="Base64 encoded face image")


class AttendanceRecord(BaseModel):
    """Schema for attendance record"""
    id: str
    employee_id: str
    employee_name: str
    class Config:
        from_attributes = True


class IdentifyResponse(BaseModel):
    """Schema for employee identification response"""
    success: bool
    message: str
    employee_id: Optional[str] = None
    employee_name: Optional[str] = None
    department: Optional[str] = None
    position: Optional[str] = None
    confidence_score: Optional[float] = None
    already_marked: bool = False


class AttendanceResponse(BaseModel):
    """Schema for attendance marking response"""
    success: bool
    message: str
    employee_id: Optional[str] = None
    employee_name: Optional[str] = None
    check_in_time: Optional[str] = None
    status: Optional[str] = None
    confidence_score: Optional[float] = None


class AttendanceStats(BaseModel):
    """Schema for attendance statistics"""
    total_employees: int
    present: int
    late: int
    absent: int
    total_marked: int
    attendance_rate: float


class DailyStats(BaseModel):
    """Schema for daily attendance statistics"""
    date: str
    present: int
    late: int
    absent: int
    total: int


class WeeklyReport(BaseModel):
    """Schema for weekly attendance report"""
    start_date: str
    end_date: str
    daily_stats: List[DailyStats]
    total_stats: AttendanceStats


class MonthlyReport(BaseModel):
    """Schema for monthly attendance report"""
    month: str
    year: int
    daily_stats: List[DailyStats]
    total_stats: AttendanceStats


class DepartmentStats(BaseModel):
    """Schema for department-wise statistics"""
    department: str
    total_employees: int
    present: int
    late: int
    absent: int
    attendance_rate: float
