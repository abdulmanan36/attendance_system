from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


class EmployeeBase(BaseModel):
    """Base employee schema"""
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    department: str = Field(..., min_length=1, max_length=50)
    position: str = Field(..., min_length=1, max_length=100)


class EmployeeCreate(EmployeeBase):
    """Schema for creating a new employee"""
    face_images: List[str] = Field(..., min_items=1, max_items=6, description="1-6 base64 encoded face images")


class EmployeeUpdate(BaseModel):
    """Schema for updating employee details"""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    department: Optional[str] = Field(None, min_length=1, max_length=50)
    position: Optional[str] = Field(None, min_length=1, max_length=100)


class EmployeeResponse(EmployeeBase):
    """Schema for employee response"""
    id: str
    face_images_count: int = 0
    created_at: str
    
    class Config:
        from_attributes = True


class EmployeeDetail(EmployeeResponse):
    """Detailed employee schema with additional info"""
    updated_at: Optional[str] = None
    total_attendance: int = 0
    attendance_rate: float = 0.0


class AddFaceImagesRequest(BaseModel):
    """Schema for adding face images to existing employee"""
    face_images: List[str] = Field(..., min_items=1, max_items=6, description="1-6 base64 encoded face images")
