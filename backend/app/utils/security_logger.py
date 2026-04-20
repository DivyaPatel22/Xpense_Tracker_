"""Security logging utilities."""
from typing import Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models import SecurityLog


class SecurityLogger:
    """Utility class for security event logging."""

    @staticmethod
    async def log_login_attempt(
        db: Session,
        email: str,
        success: bool,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        user_id: Optional[str] = None,
    ) -> SecurityLog:
        """Log authentication attempt."""
        log = SecurityLog(
            user_id=user_id,
            email=email,
            event_type="success_login" if success else "failed_login",
            ip_address=ip_address,
            user_agent=user_agent,
            status="success" if success else "failed",
            message=f"Login {'successful' if success else 'failed'}",
        )
        db.add(log)
        db.commit()
        db.refresh(log)
        return log

    @staticmethod
    async def log_admin_action(
        db: Session,
        admin_id: str,
        action: str,
        resource: str,
        details: Optional[str] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
    ) -> SecurityLog:
        """Log admin action for audit trail."""
        message = f"Admin {action} on {resource}"
        if details:
            message += f": {details}"

        log = SecurityLog(
            user_id=admin_id,
            email="admin_action",
            event_type="admin_action",
            ip_address=ip_address,
            user_agent=user_agent,
            status="success",
            message=message,
        )
        db.add(log)
        db.commit()
        db.refresh(log)
        return log

    @staticmethod
    async def check_failed_login_rate(
        db: Session,
        email: str,
        threshold: int = 5,
        time_window_minutes: int = 60,
    ) -> bool:
        """Check if login attempt rate exceeds threshold."""
        cutoff_time = datetime.utcnow() - timedelta(minutes=time_window_minutes)
        failed_count = (
            db.query(SecurityLog)
            .filter(
                SecurityLog.email == email,
                SecurityLog.event_type == "failed_login",
                SecurityLog.created_at >= cutoff_time,
            )
            .count()
        )
        return failed_count >= threshold
