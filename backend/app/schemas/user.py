"""User Pydantic schemas."""
from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class UserResponse(BaseModel):
    """User response schema."""
    id: str
    name: str
    email: str
    avatar_url: Optional[str] = None
    currency: str
    theme: str
    language: str
    date_format: str
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserSettingsResponse(BaseModel):
    """User settings response schema."""
    currency: str
    theme: str
    language: str
    date_format: str

    model_config = ConfigDict(from_attributes=True)


class UserUpdateRequest(BaseModel):
    """User update request schema."""
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    avatar_url: Optional[str] = None
    theme: Optional[str] = None
    language: Optional[str] = None
    date_format: Optional[str] = None
    currency: Optional[str] = None


class UserSettingsUpdateRequest(BaseModel):
    """User settings update request schema."""
    currency: Optional[str] = None
    theme: Optional[str] = None
    language: Optional[str] = None
    date_format: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    """Change password request schema."""
    old_password: str = Field(..., min_length=8)
    new_password: str = Field(..., min_length=8)
