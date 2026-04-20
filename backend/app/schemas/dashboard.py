"""Dashboard Pydantic schemas."""
from typing import Optional, List
from decimal import Decimal
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class DashboardSummaryResponse(BaseModel):
    total_balance: Decimal
    total_income: Decimal
    total_expenses: Decimal
    savings: Decimal
    period: str


class RecentTransactionResponse(BaseModel):
    id: str
    type: str
    title: str
    amount: Decimal
    currency: str
    date: datetime


class DashboardSnapshotResponse(BaseModel):
    balance: Decimal
    income_this_month: Decimal
    expenses_this_month: Decimal
    budgets_on_track: int
    budgets_total: int
