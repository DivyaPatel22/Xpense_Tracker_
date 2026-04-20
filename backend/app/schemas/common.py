"""Common/shared Pydantic schemas."""
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class MessageResponse(BaseModel):
    """Generic message response schema."""
    message: str


class UploadResponse(BaseModel):
    """File upload response schema."""
    receipt_url: str


class PaginatedResponse(BaseModel):
    """Paginated response schema."""
    items: List
    total: int
    page: int
    limit: int


class CategoryResponse(BaseModel):
    """Category response schema."""
    id: str
    name: str
    type: str
    color: str
    icon: Optional[str] = None
    is_default: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CategoryCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    type: str = Field(..., description="expense, income, or both")
    color: str = Field(default="#6B9E78")
    icon: Optional[str] = None


class CategoryUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    type: Optional[str] = None
    color: Optional[str] = None
    icon: Optional[str] = None


class TagResponse(BaseModel):
    """Tag response schema."""
    id: str
    name: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TagCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)


class NotificationResponse(BaseModel):
    id: str
    type: str
    title: str
    message: str
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
