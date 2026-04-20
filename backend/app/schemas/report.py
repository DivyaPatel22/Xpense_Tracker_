"""Report Pydantic schemas."""
from decimal import Decimal
from pydantic import BaseModel


class ReportResponse(BaseModel):
    period: str
    income: Decimal
    expenses: Decimal
    net: Decimal


class CategoryReportResponse(BaseModel):
    category_name: str
    total_amount: Decimal
    percentage: float
    transaction_count: int
