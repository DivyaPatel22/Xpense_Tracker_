"""Admin service layer for admin operations."""
from typing import Dict, List
from datetime import datetime, timedelta
from decimal import Decimal
from sqlalchemy import func, and_
from sqlalchemy.orm import Session
from app.models import User, SecurityLog, Announcement, AnnouncementRead, Expense, Income


class AdminService:
    """Service class for admin operations."""

    @staticmethod
    async def get_user_stats(db: Session, user_id: str) -> Dict:
        total_expenses = db.query(func.count(Expense.id)).filter(Expense.user_id == user_id).scalar() or 0
        total_income = db.query(func.count(Income.id)).filter(Income.user_id == user_id).scalar() or 0
        return {"total_expenses": total_expenses, "total_income": total_income}

    @staticmethod
    async def get_platform_stats(db: Session) -> Dict:
        total_users = db.query(func.count(User.id)).scalar() or 0
        active_users = db.query(func.count(User.id)).filter(User.is_active == True).scalar() or 0
        first_of_month = datetime(datetime.utcnow().year, datetime.utcnow().month, 1)
        new_users = db.query(func.count(User.id)).filter(User.created_at >= first_of_month).scalar() or 0
        total_txns = (db.query(func.count(Expense.id)).scalar() or 0) + (db.query(func.count(Income.id)).scalar() or 0)
        total_income = db.query(func.sum(Income.amount)).scalar() or Decimal(0)
        total_expenses = db.query(func.sum(Expense.amount)).scalar() or Decimal(0)
        avg_balance = float((total_income - total_expenses) / active_users) if active_users > 0 else 0.0
        return {"total_users": total_users, "active_users": active_users, "new_users_this_month": new_users, "total_transactions": total_txns, "total_income": float(total_income), "total_expenses": float(total_expenses), "average_user_balance": avg_balance, "growth_rate": 0.0}

    @staticmethod
    async def broadcast_announcement(db: Session, announcement_id: str) -> Dict:
        users = db.query(User).filter(User.is_active == True).all()
        for user in users:
            existing = db.query(AnnouncementRead).filter(and_(AnnouncementRead.announcement_id == announcement_id, AnnouncementRead.user_id == user.id)).first()
            if not existing:
                db.add(AnnouncementRead(announcement_id=announcement_id, user_id=user.id, read_at=datetime.utcnow()))
        db.commit()
        return {"success": True, "message": f"Broadcast to {len(users)} users"}

    @staticmethod
    async def get_login_method_stats(db: Session) -> Dict:
        email_pw = db.query(func.count(User.id)).filter(User.oauth_provider == None).scalar() or 0
        google = db.query(func.count(User.id)).filter(User.oauth_provider == "google").scalar() or 0
        return {"email_password": email_pw, "google_oauth": google}

    @staticmethod
    async def get_security_log_stats(db: Session) -> Dict:
        today_start = datetime.combine(datetime.utcnow().date(), datetime.min.time())
        week_ago = datetime.utcnow() - timedelta(days=7)
        failed_today = db.query(func.count(SecurityLog.id)).filter(and_(SecurityLog.event_type == "failed_login", SecurityLog.created_at >= today_start)).scalar() or 0
        failed_week = db.query(func.count(SecurityLog.id)).filter(and_(SecurityLog.event_type == "failed_login", SecurityLog.created_at >= week_ago)).scalar() or 0
        return {"failed_logins_today": failed_today, "failed_logins_this_week": failed_week, "suspicious_ips": [], "top_events": []}
