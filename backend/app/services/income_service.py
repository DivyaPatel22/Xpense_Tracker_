"""Income service for business logic."""
from typing import Optional, List, Tuple
from datetime import datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.models import Income, User
from app.schemas.income import IncomeCreateRequest, IncomeUpdateRequest


class IncomeService:
    """Service class for income operations."""

    @staticmethod
    def create_income(db: Session, user: User, request: IncomeCreateRequest) -> Income:
        try:
            income = Income(
                user_id=user.id, title=request.title, description=request.description,
                amount=request.amount, currency=request.currency, category_id=request.category_id,
                source=request.source, date=request.date, is_recurring=request.is_recurring,
                recurrence_type=request.recurrence_type, recurrence_end=request.recurrence_end,
            )
            db.add(income)
            db.commit()
            db.refresh(income)
            return income
        except Exception as e:
            db.rollback()
            raise e

    @staticmethod
    def get_income(db: Session, user: User, income_id: str) -> Optional[Income]:
        return db.query(Income).filter(and_(Income.id == income_id, Income.user_id == user.id)).first()

    @staticmethod
    def list_incomes(
        db: Session, user: User,
        start_date=None, end_date=None, category_id=None, source=None,
        search=None, sort_by="date", order="desc", page=1, limit=20,
    ) -> Tuple[List[Income], int]:
        query = db.query(Income).filter(Income.user_id == user.id)
        if start_date:
            query = query.filter(Income.date >= start_date)
        if end_date:
            query = query.filter(Income.date <= end_date)
        if category_id:
            query = query.filter(Income.category_id == category_id)
        if source:
            query = query.filter(Income.source == source)
        if search:
            pattern = f"%{search}%"
            query = query.filter(or_(Income.title.ilike(pattern), Income.description.ilike(pattern)))
        total = query.count()
        if sort_by == "amount":
            query = query.order_by(Income.amount.asc() if order == "asc" else Income.amount.desc())
        else:
            query = query.order_by(Income.date.asc() if order == "asc" else Income.date.desc())
        incomes = query.offset((page - 1) * limit).limit(limit).all()
        return incomes, total

    @staticmethod
    def update_income(db: Session, user: User, income_id: str, request: IncomeUpdateRequest) -> Optional[Income]:
        income = db.query(Income).filter(and_(Income.id == income_id, Income.user_id == user.id)).first()
        if not income:
            return None
        try:
            for field in ["title", "description", "amount", "currency", "category_id", "source", "date", "is_recurring", "recurrence_type", "recurrence_end"]:
                value = getattr(request, field)
                if value is not None:
                    setattr(income, field, value)
            db.commit()
            db.refresh(income)
            return income
        except Exception as e:
            db.rollback()
            raise e

    @staticmethod
    def delete_income(db: Session, user: User, income_id: str) -> bool:
        income = db.query(Income).filter(and_(Income.id == income_id, Income.user_id == user.id)).first()
        if not income:
            return False
        db.delete(income)
        db.commit()
        return True

    @staticmethod
    def get_summary(db: Session, user: User, start_date=None, end_date=None) -> dict:
        query = db.query(Income).filter(Income.user_id == user.id)
        if start_date:
            query = query.filter(Income.date >= start_date)
        if end_date:
            query = query.filter(Income.date <= end_date)
        incomes = query.all()
        if not incomes:
            return {"total_income": Decimal(0), "average_income": Decimal(0), "highest_income": Decimal(0), "lowest_income": Decimal(0), "by_category": {}, "by_source": {}}
        amounts = [i.amount for i in incomes]
        total = sum(amounts)
        by_category, by_source = {}, {}
        for i in incomes:
            cat = i.category.name if i.category else "Uncategorized"
            by_category[cat] = by_category.get(cat, Decimal(0)) + i.amount
            by_source[i.source] = by_source.get(i.source, Decimal(0)) + i.amount
        return {"total_income": total, "average_income": total / len(amounts), "highest_income": max(amounts), "lowest_income": min(amounts), "by_category": by_category, "by_source": by_source}
