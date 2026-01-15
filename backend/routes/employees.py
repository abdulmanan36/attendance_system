from fastapi import APIRouter, HTTPException, status
from typing import List
from datetime import datetime
import uuid

from schemas.employee import (
    EmployeeCreate,
    EmployeeUpdate,
    EmployeeResponse,
    EmployeeDetail,
    AddFaceImagesRequest
)
from database.supabase_client import db
from models.face_recognition import face_model
from utils.image_processing import validate_base64_image

router = APIRouter(prefix="/api/employees", tags=["employees"])


@router.post("/register", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
async def register_employee(employee: EmployeeCreate):
    """
    Register a new employee with face images
    
    - Validates 4-6 face images
    - Generates face embeddings for each image
    - Stores employee data and embeddings in Supabase
    """
    try:
        # Validate all face images
        for idx, image in enumerate(employee.face_images):
            is_valid, error_msg = validate_base64_image(image)
            if not is_valid:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid face image {idx + 1}: {error_msg}"
                )
        
        # Generate embeddings for all face images
        embeddings = []
        for idx, image in enumerate(employee.face_images):
            embedding, error_msg = face_model.process_image_to_embedding(image)
            if embedding is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Face image {idx + 1}: {error_msg}"
                )
            embeddings.append(embedding.tolist())
        
        # Create employee record
        employee_id = str(uuid.uuid4())
        employee_data = {
            "id": employee_id,
            "name": employee.name,
            "email": employee.email,
            "department": employee.department,
            "position": employee.position,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }
        
        created_employee = await db.create_employee(employee_data)
        if not created_employee:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create employee record"
            )
        
        # Store face embeddings
        for embedding in embeddings:
            embedding_data = {
                "id": str(uuid.uuid4()),
                "employee_id": employee_id,
                "embedding": embedding,
                "created_at": datetime.utcnow().isoformat()
            }
            await db.create_face_embedding(embedding_data)
        
        return EmployeeResponse(
            id=created_employee["id"],
            name=created_employee["name"],
            email=created_employee["email"],
            department=created_employee["department"],
            position=created_employee["position"],
            face_images_count=len(embeddings),
            created_at=created_employee["created_at"]
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error registering employee: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to register employee: {str(e)}"
        )


@router.get("", response_model=List[EmployeeResponse])
async def get_all_employees():
    """Get all employees"""
    try:
        employees = await db.get_all_employees()
        
        # Get face image counts for each employee
        result = []
        for emp in employees:
            embeddings = await db.get_employee_embeddings(emp["id"])
            result.append(
                EmployeeResponse(
                    id=emp["id"],
                    name=emp["name"],
                    email=emp["email"],
                    department=emp["department"],
                    position=emp["position"],
                    avatar=emp.get("avatar"),
                    face_images_count=len(embeddings),
                    created_at=emp["created_at"]
                )
            )
        
        return result
    
    except Exception as e:
        print(f"Error fetching employees: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch employees"
        )


@router.get("/{employee_id}", response_model=EmployeeDetail)
async def get_employee(employee_id: str):
    """Get employee details by ID"""
    try:
        employee = await db.get_employee(employee_id)
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Get face embeddings count
        embeddings = await db.get_employee_embeddings(employee_id)
        
        # Get attendance stats
        attendance_records = await db.get_employee_attendance(employee_id, limit=100)
        total_attendance = len(attendance_records)
        
        return EmployeeDetail(
            id=employee["id"],
            name=employee["name"],
            email=employee["email"],
            department=employee["department"],
            position=employee["position"],
            avatar=employee.get("avatar"),
            face_images_count=len(embeddings),
            created_at=employee["created_at"],
            updated_at=employee.get("updated_at"),
            total_attendance=total_attendance,
            attendance_rate=0.0  # Can be calculated based on working days
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching employee: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch employee details"
        )


@router.put("/{employee_id}", response_model=EmployeeResponse)
async def update_employee(employee_id: str, employee_update: EmployeeUpdate):
    """Update employee details"""
    try:
        # Check if employee exists
        existing = await db.get_employee(employee_id)
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Prepare update data
        update_data = employee_update.model_dump(exclude_unset=True)
        if update_data:
            update_data["updated_at"] = datetime.utcnow().isoformat()
            updated_employee = await db.update_employee(employee_id, update_data)
            
            if not updated_employee:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Failed to update employee"
                )
            
            # Get face embeddings count
            embeddings = await db.get_employee_embeddings(employee_id)
            
            return EmployeeResponse(
                id=updated_employee["id"],
                name=updated_employee["name"],
                email=updated_employee["email"],
                department=updated_employee["department"],
                position=updated_employee["position"],
                avatar=updated_employee.get("avatar"),
                face_images_count=len(embeddings),
                created_at=updated_employee["created_at"]
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No fields to update"
            )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating employee: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update employee"
        )


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_employee(employee_id: str):
    """Delete employee and all associated data"""
    try:
        # Check if employee exists
        existing = await db.get_employee(employee_id)
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Delete face embeddings first
        await db.delete_employee_embeddings(employee_id)
        
        # Delete employee
        await db.delete_employee(employee_id)
        
        return None
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting employee: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete employee"
        )


@router.post("/{employee_id}/add-faces", response_model=EmployeeResponse)
async def add_face_images(employee_id: str, request: AddFaceImagesRequest):
    """Add more face images to an existing employee"""
    try:
        # Check if employee exists
        existing = await db.get_employee(employee_id)
        if not existing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Validate all face images
        for idx, image in enumerate(request.face_images):
            is_valid, error_msg = validate_base64_image(image)
            if not is_valid:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid face image {idx + 1}: {error_msg}"
                )
        
        # Generate embeddings for all face images
        embeddings = []
        for idx, image in enumerate(request.face_images):
            embedding, error_msg = face_model.process_image_to_embedding(image)
            if embedding is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Face image {idx + 1}: {error_msg}"
                )
            embeddings.append(embedding.tolist())
        
        # Store face embeddings
        for embedding in embeddings:
            embedding_data = {
                "id": str(uuid.uuid4()),
                "employee_id": employee_id,
                "embedding": embedding,
                "created_at": datetime.utcnow().isoformat()
            }
            await db.create_face_embedding(embedding_data)
        
        # Get updated count
        all_embeddings = await db.get_employee_embeddings(employee_id)
        
        return EmployeeResponse(
            id=existing["id"],
            name=existing["name"],
            email=existing["email"],
            department=existing["department"],
            position=existing["position"],
            avatar=existing.get("avatar"),
            face_images_count=len(all_embeddings),
            created_at=existing["created_at"]
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error adding face images: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to add face images"
        )
