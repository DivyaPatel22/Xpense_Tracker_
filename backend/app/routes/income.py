"""Income routes."""
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.income import IncomeResponse, IncomeCreateRequest, IncomeUpdateRequest
from app.schemas.common import MessageResponse
from app.services.income_service import IncomeService

router = APIRouter()


@router.get("/income", tags=["income"])
async def list_income(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
    start_date: Optional[str] = None, end_date: Optional[str] = None,
    category_id: Optional[str] = None, source: Optional[str] = None,
    search: Optional[str] = None, sort_by: str = Query("date"), order: str = Query("desc"),
    page: int = Query(1, ge=1), limit: int = Query(20, ge=1, le=100),
):
    start_dt = datetime.fromisoformat(start_date) if start_date else None
    end_dt = datetime.fromisoformat(end_date) if end_date else None
    incomes, total = IncomeService.list_incomes(db, current_user, start_dt, end_dt, category_id, source, search, sort_by, order, page, limit)
    return {"items": [IncomeResponse.model_validate(i) for i in incomes], "total": total, "page": page, "limit": limit}


@router.post("/income", response_model=IncomeResponse, tags=["income"], status_code=201)
async def create_income(request: IncomeCreateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return IncomeResponse.model_validate(IncomeService.create_income(db, current_user, request))


@router.get("/income/{income_id}", response_model=IncomeResponse, tags=["income"])
async def get_income(income_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    income = IncomeService.get_income(db, current_user, income_id)
    if not income:
        raise HTTPException(status_code=404, detail="Income not found")
    return IncomeResponse.model_validate(income)


@router.put("/income/{income_id}", response_model=IncomeResponse, tags=["income"])
async def update_income(income_id: str, request: IncomeUpdateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    income = IncomeService.update_income(db, current_user, income_id, request)
    if not income:
        raise HTTPException(status_code=404, detail="Income not found")
    return IncomeResponse.model_validate(income)


@router.delete("/income/{income_id}", response_model=MessageResponse, tags=["income"])
async def delete_income(income_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not IncomeService.delete_income(db, current_user, income_id):
        raise HTTPException(status_code=404, detail="Income not found")
    return {"message": "Income deleted successfully"}
