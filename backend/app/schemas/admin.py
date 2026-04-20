"""Admin panel Pydantic schemas."""
from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class AdminUserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
    total_expenses: Optional[int] = 0
    total_income: Optional[int] = 0

    model_config = ConfigDict(from_attributes=True)


class AdminUserDetailResponse(AdminUserResponse):
    avatar_url: Optional[str] = None
    currency: str
    theme: str
    language: str
    date_format: str


class AdminUserStatusUpdateRequest(BaseModel):
    status: str = Field(..., description="active, banned, or inactive")


class AdminUserRoleUpdateRequest(BaseModel):
    role: str = Field(..., description="user or admin")


class AdminAnnouncementResponse(BaseModel):
    id: str
    title: str
    message: str
    type: str
    created_by: str
    created_at: datetime
    updated_at: datetime
    read_count: Optional[int] = 0

    model_config = ConfigDict(from_attributes=True)


class AdminAnnouncementCreateRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1, max_length=2000)
    type: str = Field(..., description="info, warning, success, or error")


class AdminAnnouncementUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    message: Optional[str] = Field(None, min_length=1, max_length=2000)
    type: Optional[str] = None


class AdminAnalyticsOverviewResponse(BaseModel):
    total_users: int
    active_users: int
    new_users_this_month: int
    total_transactions: int
    total_income: float
    total_expenses: float
    average_user_balance: float
    growth_rate: float


class AdminSecurityLogResponse(BaseModel):
    id: str
    email: str
    event_type: str
    status: str
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    message: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ListResponse(BaseModel):
    items: list
    total: int
    page: int
    limit: int
    total_pages: int
