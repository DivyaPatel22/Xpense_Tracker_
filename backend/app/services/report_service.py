"""Report service for business logic."""
from typing import List, Optional
from datetime import datetime
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import and_
from dateutil.relativedelta import relativedelta
from collections import defaultdict
from app.models import Expense, Income, User
import csv, io


class ReportService:
    """Service class for report operations."""

    @staticmethod
    def get_monthly_report(db: Session, user: User, year=None, month=None) -> dict:
        now = datetime.utcnow()
        year = year or now.year
        month = month or now.month
        start = datetime(year, month, 1)
        end = (datetime(year, month + 1, 1) if month < 12 else datetime(year + 1, 1, 1)) - relativedelta(seconds=1)
        inc = sum(i.amount for i in db.query(Income).filter(and_(Income.user_id == user.id, Income.date >= start, Income.date <= end)).all()) or Decimal(0)
        exp = sum(e.amount for e in db.query(Expense).filter(and_(Expense.user_id == user.id, Expense.date >= start, Expense.date <= end)).all()) or Decimal(0)
        return {"period": f"{year}-{month:02d}", "income": inc, "expenses": exp, "net": inc - exp}

    @staticmethod
    def get_yearly_report(db: Session, user: User, year=None) -> dict:
        year = year or datetime.utcnow().year
        start = datetime(year, 1, 1)
        end = datetime(year + 1, 1, 1) - relativedelta(seconds=1)
        inc = sum(i.amount for i in db.query(Income).filter(and_(Income.user_id == user.id, Income.date >= start, Income.date <= end)).all()) or Decimal(0)
        exp = sum(e.amount for e in db.query(Expense).filter(and_(Expense.user_id == user.id, Expense.date >= start, Expense.date <= end)).all()) or Decimal(0)
        return {"period": str(year), "income": inc, "expenses": exp, "net": inc - exp}

    @staticmethod
    def get_category_report(db: Session, user: User) -> List[dict]:
        expenses = db.query(Expense).filter(Expense.user_id == user.id).all()
        totals = defaultdict(Decimal)
        for e in expenses:
            cat = e.category.name if e.category else "Uncategorized"
            totals[cat] += e.amount
        total = sum(totals.values()) or Decimal(1)
        report = []
        for cat, amt in totals.items():
            count = len([e for e in expenses if (e.category.name if e.category else "Uncategorized") == cat])
            report.append({"category_name": cat, "total_amount": amt, "percentage": float(amt / total * 100), "transaction_count": count})
        report.sort(key=lambda x: x["total_amount"], reverse=True)
        return report

    @staticmethod
    def get_trend(db: Session, user: User, months: int = 6) -> List[dict]:
        now = datetime.utcnow()
        base = datetime(now.year, now.month, 1)
        trend = []
        for i in range(months - 1, -1, -1):
            ms = base - relativedelta(months=i)
            me = (datetime(ms.year, ms.month + 1, 1) if ms.month < 12 else datetime(ms.year + 1, 1, 1)) - relativedelta(seconds=1)
            inc = sum(i.amount for i in db.query(Income).filter(and_(Income.user_id == user.id, Income.date >= ms, Income.date <= me)).all()) or Decimal(0)
            exp = sum(e.amount for e in db.query(Expense).filter(and_(Expense.user_id == user.id, Expense.date >= ms, Expense.date <= me)).all()) or Decimal(0)
            trend.append({"period": ms.strftime("%b %Y"), "income": float(inc), "expenses": float(exp), "savings": float(inc - exp)})
        return trend

    @staticmethod
    def export_csv(db: Session, user: User, start_date=None, end_date=None) -> str:
        query = db.query(Expense).filter(Expense.user_id == user.id)
        if start_date:
            query = query.filter(Expense.date >= start_date)
        if end_date:
            query = query.filter(Expense.date <= end_date)
        expenses = query.order_by(Expense.date.desc()).all()
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Date", "Title", "Amount", "Currency", "Category", "Payment Method", "Description", "Tags"])
        for e in expenses:
            writer.writerow([e.date.isoformat(), e.title, float(e.amount), e.currency, e.category.name if e.category else "Uncategorized", e.payment_method, e.description or "", ", ".join(t.name for t in e.tags)])
        return output.getvalue()
