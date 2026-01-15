import asyncio
from database.supabase_client import db

async def verify():
    print("Verifying database connection...")
    try:
        # Check employees table
        print("Checking 'employees' table...")
        employees = db.client.table("employees").select("count", count="exact").execute()
        print(f"Employees table accessible. Count: {employees.count}")

        # Check attendance_records table
        print("Checking 'attendance_records' table...")
        records = db.client.table("attendance_records").select("count", count="exact").execute()
        print(f"Attendance records table accessible. Count: {records.count}")
        
        print("SUCCESS: Database is fully accessible.")
    except Exception as e:
        print(f"FAILURE: Database Check Failed. Error: {e}")

if __name__ == "__main__":
    asyncio.run(verify())
