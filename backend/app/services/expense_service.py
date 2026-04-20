"""Expense service for business logic."""
from typing import Optional, List, Tuple
from datetime import datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.models import Expense, ExpenseTag, Tag, User
from app.schemas.expense import ExpenseCreateRequest, ExpenseUpdateRequest


class ExpenseService:
    """Service class for expense operations."""

    @staticmethod
    def create_expense(db: Session, user: User, request: ExpenseCreateRequest) -> Expense:
        try:
            expense = Expense(
                user_id=user.id,
                title=request.title,
                description=request.description,
                amount=request.amount,
                currency=request.currency,
                category_id=request.category_id,
                payment_method=request.payment_method,
                date=request.date,
                receipt_url=request.receipt_url,
                is_recurring=request.is_recurring,
                recurrence_type=request.recurrence_type,
                recurrence_end=request.recurrence_end,
            )
            db.add(expense)
            db.flush()

            if request.tags:
                for tag_id in request.tags:
                    tag = db.query(Tag).filter(and_(Tag.id == tag_id, Tag.user_id == user.id)).first()
                    if tag:
                        db.add(ExpenseTag(expense_id=expense.id, tag_id=tag.id))

            db.commit()
            db.refresh(expense)
            return expense
        except Exception as e:
            db.rollback()
            raise e

    @staticmethod
    def get_expense(db: Session, user: User, expense_id: str) -> Optional[Expense]:
        return db.query(Expense).filter(and_(Expense.id == expense_id, Expense.user_id == user.id)).first()

    @staticmethod
    def list_expenses(
        db: Session, user: User,
        start_date: Optional[datetime] = None, end_date: Optional[datetime] = None,
        category_id: Optional[str] = None, payment_method: Optional[str] = None,
        tag: Optional[str] = None, search: Optional[str] = None,
        sort_by: str = "date", order: str = "desc",
        page: int = 1, limit: int = 20,
    ) -> Tuple[List[Expense], int]:
        query = db.query(Expense).filter(Expense.user_id == user.id)

        if start_date:
            query = query.filter(Expense.date >= start_date)
        if end_date:
            query = query.filter(Expense.date <= end_date)
        if category_id:
            query = query.filter(Expense.category_id == category_id)
        if payment_method:
            query = query.filter(Expense.payment_method == payment_method)
        if tag:
            query = query.join(Expense.tags).filter(Tag.name == tag)
        if search:
            pattern = f"%{search}%"
            query = query.filter(or_(Expense.title.ilike(pattern), Expense.description.ilike(pattern)))

        total = query.count()

        if sort_by == "amount":
            query = query.order_by(Expense.amount.asc() if order == "asc" else Expense.amount.desc())
        else:
            query = query.order_by(Expense.date.asc() if order == "asc" else Expense.date.desc())

        expenses = query.offset((page - 1) * limit).limit(limit).all()
        return expenses, total

    @staticmethod
    def update_expense(db: Session, user: User, expense_id: str, request: ExpenseUpdateRequest) -> Optional[Expense]:
        expense = db.query(Expense).filter(and_(Expense.id == expense_id, Expense.user_id == user.id)).first()
        if not expense:
            return None
        try:
            for field in ["title", "description", "amount", "currency", "category_id", "payment_method", "date", "receipt_url", "is_recurring", "recurrence_type", "recurrence_end"]:
                value = getattr(request, field)
                if value is not None:
                    setattr(expense, field, value)
            if request.tags is not None:
                db.query(ExpenseTag).filter(ExpenseTag.expense_id == expense_id).delete()
                for tag_id in request.tags:
                    tag = db.query(Tag).filter(and_(Tag.id == tag_id, Tag.user_id == user.id)).first()
                    if tag:
                        db.add(ExpenseTag(expense_id=expense.id, tag_id=tag.id))
            db.commit()
            db.refresh(expense)
            return expense
        except Exception as e:
            db.rollback()
            raise e

    @staticmethod
    def delete_expense(db: Session, user: User, expense_id: str) -> bool:
        expense = db.query(Expense).filter(and_(Expense.id == expense_id, Expense.user_id == user.id)).first()
        if not expense:
            return False
        db.delete(expense)
        db.commit()
        return True

    @staticmethod
    def get_summary(db: Session, user: User, start_date=None, end_date=None) -> dict:
        query = db.query(Expense).filter(Expense.user_id == user.id)
        if start_date:
            query = query.filter(Expense.date >= start_date)
        if end_date:
            query = query.filter(Expense.date <= end_date)
        expenses = query.all()
        if not expenses:
            return {"total_expenses": Decimal(0), "average_expense": Decimal(0), "highest_expense": Decimal(0), "lowest_expense": Decimal(0), "by_category": {}, "by_payment_method": {}}
        amounts = [e.amount for e in expenses]
        total = sum(amounts)
        by_category, by_payment_method = {}, {}
        for e in expenses:
            cat = e.category.name if e.category else "Uncategorized"
            by_category[cat] = by_category.get(cat, Decimal(0)) + e.amount
            by_payment_method[e.payment_method] = by_payment_method.get(e.payment_method, Decimal(0)) + e.amount
        return {"total_expenses": total, "average_expense": total / len(amounts), "highest_expense": max(amounts), "lowest_expense": min(amounts), "by_category": by_category, "by_payment_method": by_payment_method}

    @staticmethod
    def set_receipt_url(db: Session, user: User, expense_id: str, receipt_url: str) -> Optional[Expense]:
        expense = db.query(Expense).filter(and_(Expense.id == expense_id, Expense.user_id == user.id)).first()
        if not expense:
            return None
        expense.receipt_url = receipt_url
        db.commit()
        db.refresh(expense)
        return expense
