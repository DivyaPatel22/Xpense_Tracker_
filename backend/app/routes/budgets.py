"""Budget routes."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.budget import BudgetResponse, BudgetCreateRequest, BudgetUpdateRequest, BudgetStatusResponse
from app.schemas.common import MessageResponse
from app.services.budget_service import BudgetService

router = APIRouter()


@router.get("/budgets", tags=["budgets"])
async def list_budgets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user), page: int = Query(1, ge=1), limit: int = Query(20, ge=1, le=100)):
    budgets, total = BudgetService.list_budgets(db, current_user, page, limit)
    return {"items": [BudgetResponse.model_validate(b) for b in budgets], "total": total, "page": page, "limit": limit}


@router.post("/budgets", response_model=BudgetResponse, tags=["budgets"], status_code=201)
async def create_budget(request: BudgetCreateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return BudgetResponse.model_validate(BudgetService.create_budget(db, current_user, request))


@router.get("/budgets/{budget_id}", response_model=BudgetResponse, tags=["budgets"])
async def get_budget(budget_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    budget = BudgetService.get_budget(db, current_user, budget_id)
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    return BudgetResponse.model_validate(budget)


@router.put("/budgets/{budget_id}", response_model=BudgetResponse, tags=["budgets"])
async def update_budget(budget_id: str, request: BudgetUpdateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    budget = BudgetService.update_budget(db, current_user, budget_id, request)
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    return BudgetResponse.model_validate(budget)


@router.delete("/budgets/{budget_id}", response_model=MessageResponse, tags=["budgets"])
async def delete_budget(budget_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not BudgetService.delete_budget(db, current_user, budget_id):
        raise HTTPException(status_code=404, detail="Budget not found")
    return {"message": "Budget deleted successfully"}


@router.get("/budgets/{budget_id}/status", response_model=BudgetStatusResponse, tags=["budgets"])
async def get_budget_status(budget_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    status = BudgetService.get_budget_status(db, current_user, budget_id)
    if not status:
        raise HTTPException(status_code=404, detail="Budget not found")
    return BudgetStatusResponse(**status)
