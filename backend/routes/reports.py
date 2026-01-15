from fastapi import APIRouter, HTTPException, status
from typing import List
from datetime import datetime, date, timedelta
from collections import defaultdict

from schemas.attendance import (
    AttendanceStats,
    DailyStats,
    WeeklyReport,
    MonthlyReport,
    DepartmentStats
)
from database.supabase_client import db

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/daily/{date_str}", response_model=DailyStats)
async def get_daily_report(date_str: str):
    """Get daily attendance report"""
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
        
        return DailyStats(
            date=date_str,
            present=stats["present"],
            late=stats["late"],
            absent=stats["absent"],
            total=stats["total_employees"]
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching daily report: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch daily report"
        )


@router.get("/weekly", response_model=WeeklyReport)
async def get_weekly_report(start_date: str = None):
    """
    Get weekly attendance report
    
    If start_date not provided, uses current week (Monday to Sunday)
    """
    try:
        # Determine start date
        if start_date:
            try:
                start = datetime.strptime(start_date, "%Y-%m-%d").date()
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid date format. Use YYYY-MM-DD"
                )
        else:
            # Get current week's Monday
            today = date.today()
            start = today - timedelta(days=today.weekday())
        
        # Get 7 days of data
        daily_stats = []
        total_present = 0
        total_late = 0
        total_absent = 0
        
        for i in range(7):
            current_date = start + timedelta(days=i)
            date_str = current_date.isoformat()
            
            stats = await db.get_attendance_stats(date_str)
            
            daily_stats.append(
                DailyStats(
                    date=date_str,
                    present=stats["present"],
                    late=stats["late"],
                    absent=stats["absent"],
                    total=stats["total_employees"]
                )
            )
            
            total_present += stats["present"]
            total_late += stats["late"]
            total_absent += stats["absent"]
        
        # Calculate overall stats
        total_employees = daily_stats[0].total if daily_stats else 0
        total_marked = total_present + total_late
        attendance_rate = (total_marked / (total_employees * 7) * 100) if total_employees > 0 else 0
        
        end_date = start + timedelta(days=6)
        
        return WeeklyReport(
            start_date=start.isoformat(),
            end_date=end_date.isoformat(),
            daily_stats=daily_stats,
            total_stats=AttendanceStats(
                total_employees=total_employees,
                present=total_present,
                late=total_late,
                absent=total_absent,
                total_marked=total_marked,
                attendance_rate=round(attendance_rate, 2)
            )
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching weekly report: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch weekly report"
        )


@router.get("/monthly", response_model=MonthlyReport)
async def get_monthly_report(month: int = None, year: int = None):
    """
    Get monthly attendance report
    
    If month/year not provided, uses current month
    """
    try:
        # Determine month and year
        if month is None or year is None:
            today = date.today()
            month = month or today.month
            year = year or today.year
        
        # Validate month
        if month < 1 or month > 12:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Month must be between 1 and 12"
            )
        
        # Get number of days in month
        if month == 12:
            next_month = date(year + 1, 1, 1)
        else:
            next_month = date(year, month + 1, 1)
        
        days_in_month = (next_month - date(year, month, 1)).days
        
        # Get daily stats for each day
        daily_stats = []
        total_present = 0
        total_late = 0
        total_absent = 0
        
        for day in range(1, days_in_month + 1):
            current_date = date(year, month, day)
            date_str = current_date.isoformat()
            
            stats = await db.get_attendance_stats(date_str)
            
            daily_stats.append(
                DailyStats(
                    date=date_str,
                    present=stats["present"],
                    late=stats["late"],
                    absent=stats["absent"],
                    total=stats["total_employees"]
                )
            )
            
            total_present += stats["present"]
            total_late += stats["late"]
            total_absent += stats["absent"]
        
        # Calculate overall stats
        total_employees = daily_stats[0].total if daily_stats else 0
        total_marked = total_present + total_late
        attendance_rate = (total_marked / (total_employees * days_in_month) * 100) if total_employees > 0 else 0
        
        return MonthlyReport(
            month=f"{year}-{month:02d}",
            year=year,
            daily_stats=daily_stats,
            total_stats=AttendanceStats(
                total_employees=total_employees,
                present=total_present,
                late=total_late,
                absent=total_absent,
                total_marked=total_marked,
                attendance_rate=round(attendance_rate, 2)
            )
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching monthly report: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch monthly report"
        )


@router.get("/departments", response_model=List[DepartmentStats])
async def get_department_stats(date_str: str = None):
    """
    Get department-wise attendance statistics
    
    If date not provided, uses today
    """
    try:
        # Determine date
        if date_str:
            try:
                datetime.strptime(date_str, "%Y-%m-%d")
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid date format. Use YYYY-MM-DD"
                )
        else:
            date_str = date.today().isoformat()
        
        # Get all employees grouped by department
        employees = await db.get_all_employees()
        dept_employees = defaultdict(list)
        for emp in employees:
            dept_employees[emp["department"]].append(emp["id"])
        
        # Get attendance records for the date
        attendance_records = await db.get_attendance_by_date(date_str)
        dept_attendance = defaultdict(lambda: {"present": 0, "late": 0})
        
        for record in attendance_records:
            employee = record.get("employees", {})
            dept = employee.get("department", "Unknown")
            status = record["status"]
            
            if status == "present":
                dept_attendance[dept]["present"] += 1
            elif status == "late":
                dept_attendance[dept]["late"] += 1
        
        # Build department stats
        result = []
        for dept, emp_ids in dept_employees.items():
            total = len(emp_ids)
            present = dept_attendance[dept]["present"]
            late = dept_attendance[dept]["late"]
            marked = present + late
            absent = total - marked
            attendance_rate = (marked / total * 100) if total > 0 else 0
            
            result.append(
                DepartmentStats(
                    department=dept,
                    total_employees=total,
                    present=present,
                    late=late,
                    absent=absent,
                    attendance_rate=round(attendance_rate, 2)
                )
            )
        
        return result
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching department stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch department statistics"
        )
