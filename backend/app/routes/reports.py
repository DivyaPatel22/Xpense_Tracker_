"""Report routes."""
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.report import ReportResponse, CategoryReportResponse
from app.services.report_service import ReportService

router = APIRouter()


@router.get("/reports/monthly", tags=["reports"])
async def monthly(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), year: Optional[int] = None, month: Optional[int] = None):
    return ReportResponse(**ReportService.get_monthly_report(db, current_user, year, month))


@router.get("/reports/yearly", tags=["reports"])
async def yearly(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), year: Optional[int] = None):
    return ReportResponse(**ReportService.get_yearly_report(db, current_user, year))


@router.get("/reports/trend", tags=["reports"])
async def trend(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), months: int = Query(6, ge=1, le=12)):
    return ReportService.get_trend(db, current_user, months)


@router.get("/reports/category", tags=["reports"])
async def category_report(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return {"items": [CategoryReportResponse(**r) for r in ReportService.get_category_report(db, current_user)]}


@router.get("/reports/export/csv", tags=["reports"])
async def export_csv(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), start_date: Optional[str] = None, end_date: Optional[str] = None):
    s = datetime.fromisoformat(start_date) if start_date else None
    e = datetime.fromisoformat(end_date) if end_date else None
    return {"content": ReportService.export_csv(db, current_user, s, e), "filename": "expenses.csv"}
