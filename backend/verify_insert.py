import asyncio
import uuid
from datetime import datetime
from database.supabase_client import db

async def verify_insert():
    print("Verifying INSERT permissions...")
    try:
        data = {
            "id": str(uuid.uuid4()),
            "name": "Test Employee",
            "email": f"test_{uuid.uuid4()}@example.com",
            "department": "IT",
            "position": "Tester",
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }
        
        print(f"Attempting to insert: {data['email']}")
        result = await db.create_employee(data)
        
        if result:
            print(f"SUCCESS: Inserted employee. ID: {result.get('id')}")
            # Clean up
            await db.delete_employee(result['id'])
            print("Cleaned up test record.")
        else:
            print("FAILURE: Insert returned None (likely RLS blocking or silent failure).")
            
    except Exception as e:
        print(f"FAILURE: Exception during insert: {e}")

if __name__ == "__main__":
    asyncio.run(verify_insert())
