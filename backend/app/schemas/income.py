"""Income Pydantic schemas."""
from typing import Optional
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field, ConfigDict


class IncomeResponse(BaseModel):
    """Income response schema."""
    id: str
    title: str
    description: Optional[str] = None
    amount: Decimal
    currency: str
    category_id: Optional[str] = None
    source: str
    date: datetime
    is_recurring: bool
    recurrence_type: Optional[str] = None
    recurrence_end: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class IncomeCreateRequest(BaseModel):
    """Income create request schema."""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    amount: Decimal = Field(..., gt=0)
    currency: str
    category_id: Optional[str] = None
    source: str = Field(..., min_length=1, max_length=100)
    date: datetime
    is_recurring: bool = False
    recurrence_type: Optional[str] = None
    recurrence_end: Optional[datetime] = None


class IncomeUpdateRequest(BaseModel):
    """Income update request schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    amount: Optional[Decimal] = Field(None, gt=0)
    currency: Optional[str] = None
    category_id: Optional[str] = None
    source: Optional[str] = None
    date: Optional[datetime] = None
    is_recurring: Optional[bool] = None
    recurrence_type: Optional[str] = None
    recurrence_end: Optional[datetime] = None
