from supabase import create_client, Client
from functools import lru_cache
from config import get_settings


@lru_cache()
def get_supabase_client() -> Client:
    """Get cached Supabase client instance"""
    settings = get_settings()
    return create_client(settings.supabase_url, settings.supabase_key)


class SupabaseDB:
    """Wrapper class for Supabase database operations"""
    
    def __init__(self):
        self.client = get_supabase_client()
    
    # Employee operations
    async def create_employee(self, employee_data: dict) -> dict:
        """Create a new employee record"""
        response = self.client.table("employees").insert(employee_data).execute()
        return response.data[0] if response.data else None
    
    async def get_employee(self, employee_id: str) -> dict:
        """Get employee by ID"""
        response = self.client.table("employees").select("*").eq("id", employee_id).execute()
        return response.data[0] if response.data else None
    
    async def get_all_employees(self) -> list:
        """Get all employees"""
        response = self.client.table("employees").select("*").order("created_at", desc=True).execute()
        return response.data if response.data else []
    
    async def update_employee(self, employee_id: str, employee_data: dict) -> dict:
        """Update employee record"""
        response = self.client.table("employees").update(employee_data).eq("id", employee_id).execute()
        return response.data[0] if response.data else None
    
    async def delete_employee(self, employee_id: str) -> bool:
        """Delete employee record"""
        self.client.table("employees").delete().eq("id", employee_id).execute()
        return True
    
    # Face embeddings operations
    async def create_face_embedding(self, embedding_data: dict) -> dict:
        """Create a new face embedding record"""
        response = self.client.table("face_embeddings").insert(embedding_data).execute()
        return response.data[0] if response.data else None
    
    async def get_employee_embeddings(self, employee_id: str) -> list:
        """Get all face embeddings for an employee"""
        response = self.client.table("face_embeddings").select("*").eq("employee_id", employee_id).execute()
        return response.data if response.data else []
    
    async def get_all_embeddings(self) -> list:
        """Get all face embeddings with employee info"""
        response = self.client.table("face_embeddings").select("*, employees(*)").execute()
        return response.data if response.data else []
    
    async def delete_employee_embeddings(self, employee_id: str) -> bool:
        """Delete all embeddings for an employee"""
        self.client.table("face_embeddings").delete().eq("employee_id", employee_id).execute()
        return True
    
    # Attendance operations
    async def create_attendance_record(self, attendance_data: dict) -> dict:
        """Create a new attendance record"""
        response = self.client.table("attendance_records").insert(attendance_data).execute()
        return response.data[0] if response.data else None
    
    async def get_attendance_by_date(self, date: str) -> list:
        """Get all attendance records for a specific date"""
        response = (
            self.client.table("attendance_records")
            .select("*, employees(*)")
            .eq("date", date)
            .order("check_in_time", desc=False)
            .execute()
        )
        return response.data if response.data else []
    
    async def get_employee_attendance(self, employee_id: str, limit: int = 30) -> list:
        """Get attendance history for an employee"""
        response = (
            self.client.table("attendance_records")
            .select("*")
            .eq("employee_id", employee_id)
            .order("date", desc=True)
            .limit(limit)
            .execute()
        )
        return response.data if response.data else []
    
    async def check_attendance_exists(self, employee_id: str, date: str) -> bool:
        """Check if attendance already marked for employee on a specific date"""
        response = (
            self.client.table("attendance_records")
            .select("id")
            .eq("employee_id", employee_id)
            .eq("date", date)
            .execute()
        )
        return len(response.data) > 0 if response.data else False
    
    async def get_attendance_stats(self, date: str) -> dict:
        """Get attendance statistics for a specific date"""
        # Get total employees
        total_response = self.client.table("employees").select("id", count="exact").execute()
        total_employees = total_response.count if total_response.count else 0
        
        # Get attendance records for the date
        attendance_response = self.client.table("attendance_records").select("status").eq("date", date).execute()
        attendance_records = attendance_response.data if attendance_response.data else []
        
        present_count = len([r for r in attendance_records if r["status"] == "present"])
        late_count = len([r for r in attendance_records if r["status"] == "late"])
        total_marked = len(attendance_records)
        absent_count = total_employees - total_marked
        
        return {
            "total_employees": total_employees,
            "present": present_count,
            "late": late_count,
            "absent": absent_count,
            "total_marked": total_marked,
            "attendance_rate": round((total_marked / total_employees * 100), 2) if total_employees > 0 else 0
        }


# Singleton instance
db = SupabaseDB()
