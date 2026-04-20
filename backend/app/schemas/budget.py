"""Budget Pydantic schemas."""
from typing import Optional
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field, ConfigDict


class BudgetResponse(BaseModel):
    """Budget response schema."""
    id: str
    name: str
    amount: Decimal
    period: str
    start_date: datetime
    end_date: datetime
    alert_at: int
    category_id: Optional[str] = None
    spent: Optional[Decimal] = Field(default=0)
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BudgetCreateRequest(BaseModel):
    """Budget create request schema."""
    name: str = Field(..., min_length=1, max_length=100)
    amount: Decimal = Field(..., gt=0)
    category_id: Optional[str] = None
    period: str = Field(..., description="weekly, monthly, or yearly")
    start_date: datetime
    end_date: datetime
    alert_at: int = Field(default=80, ge=0, le=100)


class BudgetUpdateRequest(BaseModel):
    """Budget update request schema."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    amount: Optional[Decimal] = Field(None, gt=0)
    period: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    alert_at: Optional[int] = Field(None, ge=0, le=100)


class BudgetStatusResponse(BaseModel):
    """Budget status response schema."""
    budget_amount: Decimal
    spent: Decimal
    remaining: Decimal
    percentage: float
    status: str  # on_track, warning, exceeded
