"""Dashboard service for business logic."""
from typing import List
from datetime import datetime, timedelta
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import and_
from dateutil.relativedelta import relativedelta
from collections import defaultdict
from app.models import Expense, Income, Budget, User


class DashboardService:
    """Service class for dashboard operations."""

    @staticmethod
    def get_summary(db: Session, user: User, period: str = "this_month") -> dict:
        now = datetime.utcnow()
        if period == "this_month":
            start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            end = (start + relativedelta(months=1)) - timedelta(seconds=1)
        elif period == "this_year":
            start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
            end = (start + relativedelta(years=1)) - timedelta(seconds=1)
        else:
            start, end = None, None

        income_q = db.query(Income).filter(Income.user_id == user.id)
        expense_q = db.query(Expense).filter(Expense.user_id == user.id)
        if start:
            income_q = income_q.filter(Income.date >= start)
            expense_q = expense_q.filter(Expense.date >= start)
        if end:
            income_q = income_q.filter(Income.date <= end)
            expense_q = expense_q.filter(Expense.date <= end)

        total_income = sum(i.amount for i in income_q.all()) or Decimal(0)
        total_expenses = sum(e.amount for e in expense_q.all()) or Decimal(0)

        all_inc = sum(i.amount for i in db.query(Income).filter(Income.user_id == user.id).all()) or Decimal(0)
        all_exp = sum(e.amount for e in db.query(Expense).filter(Expense.user_id == user.id).all()) or Decimal(0)

        return {"total_balance": all_inc - all_exp, "total_income": total_income, "total_expenses": total_expenses, "savings": total_income - total_expenses, "period": period}

    @staticmethod
    def get_recent_transactions(db: Session, user: User, limit: int = 10) -> List[dict]:
        expenses = db.query(Expense).filter(Expense.user_id == user.id).order_by(Expense.date.desc()).limit(limit).all()
        incomes = db.query(Income).filter(Income.user_id == user.id).order_by(Income.date.desc()).limit(limit).all()
        txns = []
        for e in expenses:
            txns.append({"id": e.id, "type": "expense", "title": e.title, "amount": e.amount, "currency": e.currency, "date": e.date})
        for i in incomes:
            txns.append({"id": i.id, "type": "income", "title": i.title, "amount": i.amount, "currency": i.currency, "date": i.date})
        txns.sort(key=lambda x: x["date"], reverse=True)
        return txns[:limit]

    @staticmethod
    def get_pie_chart_data(db: Session, user: User, start_date=None, end_date=None) -> List[dict]:
        query = db.query(Expense).filter(Expense.user_id == user.id)
        if start_date:
            query = query.filter(Expense.date >= start_date)
        if end_date:
            query = query.filter(Expense.date <= end_date)
        totals = defaultdict(Decimal)
        for e in query.all():
            cat = e.category.name if e.category else "Uncategorized"
            totals[cat] += e.amount
        return [{"name": k, "value": float(v)} for k, v in totals.items()]

    @staticmethod
    def get_bar_chart_data(db: Session, user: User) -> List[dict]:
        now = datetime.utcnow()
        data = []
        for i in range(11, -1, -1):
            ms = now - relativedelta(months=i)
            ms = ms.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            me = (ms + relativedelta(months=1)) - timedelta(seconds=1)
            inc = sum(i.amount for i in db.query(Income).filter(and_(Income.user_id == user.id, Income.date >= ms, Income.date <= me)).all()) or Decimal(0)
            exp = sum(e.amount for e in db.query(Expense).filter(and_(Expense.user_id == user.id, Expense.date >= ms, Expense.date <= me)).all()) or Decimal(0)
            data.append({"month": ms.strftime("%b"), "income": float(inc), "expenses": float(exp)})
        return data

    @staticmethod
    def get_line_chart_data(db: Session, user: User, start_date=None, end_date=None) -> List[dict]:
        if not start_date:
            start_date = (datetime.utcnow() - timedelta(days=30)).replace(hour=0, minute=0, second=0, microsecond=0)
        if not end_date:
            end_date = datetime.utcnow()
        expenses = db.query(Expense).filter(and_(Expense.user_id == user.id, Expense.date >= start_date, Expense.date <= end_date)).all()
        daily = defaultdict(Decimal)
        for e in expenses:
            daily[e.date.date().isoformat()] += e.amount
        data, cur = [], start_date.date()
        while cur <= end_date.date():
            data.append({"date": cur.isoformat(), "amount": float(daily.get(cur.isoformat(), 0))})
            cur += timedelta(days=1)
        return data

    @staticmethod
    def get_snapshot(db: Session, user: User) -> dict:
        now = datetime.utcnow()
        ms = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        me = (ms + relativedelta(months=1)) - timedelta(seconds=1)
        all_inc = sum(i.amount for i in db.query(Income).filter(Income.user_id == user.id).all()) or Decimal(0)
        all_exp = sum(e.amount for e in db.query(Expense).filter(Expense.user_id == user.id).all()) or Decimal(0)
        m_inc = sum(i.amount for i in db.query(Income).filter(and_(Income.user_id == user.id, Income.date >= ms, Income.date <= me)).all()) or Decimal(0)
        m_exp = sum(e.amount for e in db.query(Expense).filter(and_(Expense.user_id == user.id, Expense.date >= ms, Expense.date <= me)).all()) or Decimal(0)
        budgets = db.query(Budget).filter(Budget.user_id == user.id).all()
        on_track = sum(1 for b in budgets if sum(e.amount for e in db.query(Expense).filter(and_(Expense.user_id == user.id, Expense.category_id == b.category_id, Expense.date >= b.start_date, Expense.date <= b.end_date)).all()) <= b.amount)
        return {"balance": all_inc - all_exp, "income_this_month": m_inc, "expenses_this_month": m_exp, "budgets_on_track": on_track, "budgets_total": len(budgets)}
