"""Expense Pydantic schemas."""
from typing import Optional, List
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field, ConfigDict


class CategoryResponseEmbed(BaseModel):
    """Embedded category in expense response."""
    id: str
    name: str
    type: str
    color: str
    icon: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class TagResponseEmbed(BaseModel):
    """Embedded tag in expense response."""
    id: str
    name: str

    model_config = ConfigDict(from_attributes=True)


class ExpenseResponse(BaseModel):
    """Expense response schema."""
    id: str
    title: str
    description: Optional[str] = None
    amount: Decimal
    currency: str
    category_id: Optional[str] = None
    category: Optional[CategoryResponseEmbed] = None
    payment_method: str
    date: datetime
    receipt_url: Optional[str] = None
    is_recurring: bool
    recurrence_type: Optional[str] = None
    recurrence_end: Optional[datetime] = None
    tags: List[TagResponseEmbed] = []
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ExpenseCreateRequest(BaseModel):
    """Expense create request schema."""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    amount: Decimal = Field(..., gt=0)
    currency: str
    category_id: Optional[str] = None
    payment_method: str
    date: datetime
    tags: Optional[List[str]] = []
    receipt_url: Optional[str] = None
    is_recurring: bool = False
    recurrence_type: Optional[str] = None
    recurrence_end: Optional[datetime] = None


class ExpenseUpdateRequest(BaseModel):
    """Expense update request schema."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    amount: Optional[Decimal] = Field(None, gt=0)
    currency: Optional[str] = None
    category_id: Optional[str] = None
    payment_method: Optional[str] = None
    date: Optional[datetime] = None
    tags: Optional[List[str]] = None
    receipt_url: Optional[str] = None
    is_recurring: Optional[bool] = None
    recurrence_type: Optional[str] = None
    recurrence_end: Optional[datetime] = None
