"""Budget service for business logic."""
from typing import Optional, List, Tuple
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.models import Budget, Expense, User
from app.schemas.budget import BudgetCreateRequest, BudgetUpdateRequest


class BudgetService:
    """Service class for budget operations."""

    @staticmethod
    def create_budget(db: Session, user: User, request: BudgetCreateRequest) -> Budget:
        budget = Budget(
            user_id=user.id, name=request.name, amount=request.amount,
            category_id=request.category_id, period=request.period,
            start_date=request.start_date, end_date=request.end_date, alert_at=request.alert_at,
        )
        db.add(budget)
        db.commit()
        db.refresh(budget)
        
        status = BudgetService.get_budget_status(db, user, budget.id)
        budget.spent = status["spent"] if status else Decimal(0)
        
        return budget

    @staticmethod
    def get_budget(db: Session, user: User, budget_id: str) -> Optional[Budget]:
        budget = db.query(Budget).filter(and_(Budget.id == budget_id, Budget.user_id == user.id)).first()
        if budget:
            status = BudgetService.get_budget_status(db, user, budget.id)
            budget.spent = status["spent"] if status else Decimal(0)
        return budget

    @staticmethod
    def list_budgets(db: Session, user: User, page=1, limit=20) -> Tuple[List[Budget], int]:
        query = db.query(Budget).filter(Budget.user_id == user.id)
        total = query.count()
        budgets = query.order_by(Budget.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
        for b in budgets:
            status = BudgetService.get_budget_status(db, user, b.id)
            b.spent = status["spent"] if status else Decimal(0)
        return budgets, total

    @staticmethod
    def update_budget(db: Session, user: User, budget_id: str, request: BudgetUpdateRequest) -> Optional[Budget]:
        budget = db.query(Budget).filter(and_(Budget.id == budget_id, Budget.user_id == user.id)).first()
        if not budget:
            return None
        for field in ["name", "amount", "period", "start_date", "end_date", "alert_at"]:
            value = getattr(request, field)
            if value is not None:
                setattr(budget, field, value)
        db.commit()
        db.refresh(budget)
        
        status = BudgetService.get_budget_status(db, user, budget.id)
        budget.spent = status["spent"] if status else Decimal(0)
        
        return budget

    @staticmethod
    def delete_budget(db: Session, user: User, budget_id: str) -> bool:
        budget = db.query(Budget).filter(and_(Budget.id == budget_id, Budget.user_id == user.id)).first()
        if not budget:
            return False
        db.delete(budget)
        db.commit()
        return True

    @staticmethod
    def get_budget_status(db: Session, user: User, budget_id: str) -> Optional[dict]:
        budget = db.query(Budget).filter(and_(Budget.id == budget_id, Budget.user_id == user.id)).first()
        if not budget:
            return None
        # Ensure we cover the full range of the day
        start_date = budget.start_date.replace(hour=0, minute=0, second=0, microsecond=0)
        end_date = budget.end_date.replace(hour=23, minute=59, second=59, microsecond=999999)
        
        filters = [
            Expense.user_id == user.id, 
            Expense.date >= start_date, 
            Expense.date <= end_date
        ]
        
        # Only filter by category if the budget has one assigned
        if budget.category_id:
            filters.append(Expense.category_id == budget.category_id)
            
        expenses = db.query(Expense).filter(and_(*filters)).all()
        spent = sum(e.amount for e in expenses) if expenses else Decimal(0)
        
        remaining = budget.amount - spent
        percentage = float((spent / budget.amount * 100) if budget.amount > 0 else 0)
        status = "exceeded" if percentage >= 100 else ("warning" if percentage >= budget.alert_at else "on_track")
        
        return {
            "budget_amount": budget.amount, 
            "spent": spent, 
            "remaining": remaining, 
            "percentage": percentage, 
            "status": status
        }
