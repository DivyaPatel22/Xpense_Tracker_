"""Expense routes."""
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from pathlib import Path
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.expense import ExpenseResponse, ExpenseCreateRequest, ExpenseUpdateRequest
from app.schemas.common import MessageResponse, UploadResponse
from app.services.expense_service import ExpenseService

router = APIRouter()


@router.get("/expenses", tags=["expenses"])
async def list_expenses(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
    start_date: Optional[str] = None, end_date: Optional[str] = None,
    category_id: Optional[str] = None, payment_method: Optional[str] = None,
    tag: Optional[str] = None, search: Optional[str] = None,
    sort_by: str = Query("date"), order: str = Query("desc"),
    page: int = Query(1, ge=1), limit: int = Query(20, ge=1, le=100),
):
    start_dt = datetime.fromisoformat(start_date) if start_date else None
    end_dt = datetime.fromisoformat(end_date) if end_date else None
    expenses, total = ExpenseService.list_expenses(db, current_user, start_dt, end_dt, category_id, payment_method, tag, search, sort_by, order, page, limit)
    return {"items": [ExpenseResponse.model_validate(e) for e in expenses], "total": total, "page": page, "limit": limit}


@router.post("/expenses", response_model=ExpenseResponse, tags=["expenses"], status_code=201)
async def create_expense(request: ExpenseCreateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return ExpenseResponse.model_validate(ExpenseService.create_expense(db, current_user, request))


@router.get("/expenses/{expense_id}", response_model=ExpenseResponse, tags=["expenses"])
async def get_expense(expense_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    expense = ExpenseService.get_expense(db, current_user, expense_id)
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return ExpenseResponse.model_validate(expense)


@router.put("/expenses/{expense_id}", response_model=ExpenseResponse, tags=["expenses"])
async def update_expense(expense_id: str, request: ExpenseUpdateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    expense = ExpenseService.update_expense(db, current_user, expense_id, request)
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return ExpenseResponse.model_validate(expense)


@router.delete("/expenses/{expense_id}", response_model=MessageResponse, tags=["expenses"])
async def delete_expense(expense_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not ExpenseService.delete_expense(db, current_user, expense_id):
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted successfully"}


@router.post("/expenses/{expense_id}/receipt", response_model=UploadResponse, tags=["expenses"])
async def upload_receipt(expense_id: str, file: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    allowed = {"image/jpeg", "image/png", "application/pdf"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Invalid file type")
    uploads_dir = Path("uploads/receipts") / current_user.id
    uploads_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{expense_id}_{file.filename}"
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large")
    with open(uploads_dir / filename, "wb") as f:
        f.write(contents)
    receipt_url = f"/uploads/receipts/{current_user.id}/{filename}"
    if not ExpenseService.set_receipt_url(db, current_user, expense_id, receipt_url):
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"receipt_url": receipt_url}
