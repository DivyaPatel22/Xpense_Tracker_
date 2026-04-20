"""Dashboard routes."""
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.dashboard import DashboardSummaryResponse, DashboardSnapshotResponse
from app.services.dashboard_service import DashboardService

router = APIRouter()


@router.get("/dashboard/summary", response_model=DashboardSummaryResponse, tags=["dashboard"])
async def get_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), period: str = Query("this_month")):
    return DashboardSummaryResponse(**DashboardService.get_summary(db, current_user, period))


@router.get("/dashboard/recent-transactions", tags=["dashboard"])
async def get_recent(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), limit: int = Query(10, ge=1, le=100)):
    return {"items": DashboardService.get_recent_transactions(db, current_user, limit)}


@router.get("/dashboard/charts/pie", tags=["dashboard"])
async def pie_chart(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), start_date: Optional[str] = None, end_date: Optional[str] = None):
    s = datetime.fromisoformat(start_date) if start_date else None
    e = datetime.fromisoformat(end_date) if end_date else None
    return {"data": DashboardService.get_pie_chart_data(db, current_user, s, e)}


@router.get("/dashboard/charts/bar", tags=["dashboard"])
async def bar_chart(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return {"data": DashboardService.get_bar_chart_data(db, current_user)}


@router.get("/dashboard/charts/line", tags=["dashboard"])
async def line_chart(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), start_date: Optional[str] = None, end_date: Optional[str] = None):
    s = datetime.fromisoformat(start_date) if start_date else None
    e = datetime.fromisoformat(end_date) if end_date else None
    return {"data": DashboardService.get_line_chart_data(db, current_user, s, e)}


@router.get("/dashboard/snapshot", response_model=DashboardSnapshotResponse, tags=["dashboard"])
async def snapshot(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return DashboardSnapshotResponse(**DashboardService.get_snapshot(db, current_user))
