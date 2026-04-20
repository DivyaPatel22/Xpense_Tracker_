"""Admin user, category, announcement, analytics, and security routes."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from app.database import get_db
from app.dependencies import get_current_admin
from app.models import User, Category, Expense, Income, Announcement, AnnouncementRead, SecurityLog
from app.schemas.admin import *
from app.schemas.common import MessageResponse
from app.services.admin_service import AdminService

router = APIRouter()


# ── Users ────────────────────────────────────────────────────────

@router.get("/users", response_model=ListResponse, tags=["Admin - Users"])
async def list_users(db: Session = Depends(get_db), admin: User = Depends(get_current_admin), search: Optional[str] = None, role: Optional[str] = None, is_active: Optional[bool] = None, page: int = Query(1, ge=1), limit: int = Query(10, ge=1, le=100)):
    q = db.query(User)
    if search:
        q = q.filter(or_(User.name.ilike(f"%{search}%"), User.email.ilike(f"%{search}%")))
    if role:
        q = q.filter(User.role == role)
    if is_active is not None:
        q = q.filter(User.is_active == is_active)
    total = q.count()
    users = q.offset((page - 1) * limit).limit(limit).all()
    items = []
    for u in users:
        stats = await AdminService.get_user_stats(db, u.id)
        items.append(AdminUserResponse(id=u.id, name=u.name, email=u.email, role=u.role, is_active=u.is_active, created_at=u.created_at, updated_at=u.updated_at, total_expenses=stats.get("total_expenses", 0), total_income=stats.get("total_income", 0)))
    return ListResponse(items=items, total=total, page=page, limit=limit, total_pages=(total + limit - 1) // limit)


@router.put("/users/{user_id}/status", tags=["Admin - Users"])
async def update_user_status(user_id: str, request: AdminUserStatusUpdateRequest, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = request.status == "active"
    db.commit()
    return {"message": f"User status updated to {request.status}"}


@router.put("/users/{user_id}/role", tags=["Admin - Users"])
async def update_user_role(user_id: str, request: AdminUserRoleUpdateRequest, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if request.role not in ["user", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    if request.role == "user" and user.role == "admin":
        if db.query(func.count(User.id)).filter(User.role == "admin").scalar() <= 1:
            raise HTTPException(status_code=400, detail="Cannot demote the last admin")
    user.role = request.role
    db.commit()
    return {"message": f"User role updated to {request.role}"}


@router.delete("/users/{user_id}", tags=["Admin - Users"])
async def delete_user(user_id: str, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = False
    db.commit()
    return {"message": "User deactivated"}


# ── Analytics ────────────────────────────────────────────────────

@router.get("/analytics/overview", response_model=AdminAnalyticsOverviewResponse, tags=["Admin - Analytics"])
async def analytics_overview(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    return AdminAnalyticsOverviewResponse(**(await AdminService.get_platform_stats(db)))


# ── Announcements ────────────────────────────────────────────────

@router.get("/announcements", tags=["Admin - Announcements"])
async def list_announcements(db: Session = Depends(get_db), admin: User = Depends(get_current_admin), page: int = Query(1, ge=1), limit: int = Query(10, ge=1, le=100)):
    q = db.query(Announcement).order_by(Announcement.created_at.desc())
    total = q.count()
    anns = q.offset((page - 1) * limit).limit(limit).all()
    items = []
    for a in anns:
        rc = db.query(func.count(AnnouncementRead.id)).filter(AnnouncementRead.announcement_id == a.id).scalar() or 0
        items.append(AdminAnnouncementResponse(id=a.id, title=a.title, message=a.message, type=a.type, created_by=a.created_by, created_at=a.created_at, updated_at=a.updated_at, read_count=rc))
    return ListResponse(items=items, total=total, page=page, limit=limit, total_pages=(total + limit - 1) // limit)


@router.post("/announcements", status_code=201, tags=["Admin - Announcements"])
async def create_announcement(request: AdminAnnouncementCreateRequest, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    ann = Announcement(title=request.title, message=request.message, type=request.type, created_by=admin.id)
    db.add(ann)
    db.commit()
    db.refresh(ann)
    await AdminService.broadcast_announcement(db, ann.id)
    return AdminAnnouncementResponse(id=ann.id, title=ann.title, message=ann.message, type=ann.type, created_by=ann.created_by, created_at=ann.created_at, updated_at=ann.updated_at, read_count=0)


# ── Security Logs ────────────────────────────────────────────────

@router.get("/security-logs", tags=["Admin - Security"])
async def list_security_logs(db: Session = Depends(get_db), admin: User = Depends(get_current_admin), event_type: Optional[str] = None, page: int = Query(1, ge=1), limit: int = Query(20, ge=1, le=100)):
    q = db.query(SecurityLog).order_by(SecurityLog.created_at.desc())
    if event_type:
        q = q.filter(SecurityLog.event_type == event_type)
    total = q.count()
    logs = q.offset((page - 1) * limit).limit(limit).all()
    items = [AdminSecurityLogResponse(id=l.id, email=l.email, event_type=l.event_type, status=l.status, ip_address=l.ip_address, user_agent=l.user_agent, message=l.message, created_at=l.created_at) for l in logs]
    return ListResponse(items=items, total=total, page=page, limit=limit, total_pages=(total + limit - 1) // limit)


@router.get("/security-logs/stats", tags=["Admin - Security"])
async def security_stats(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    return await AdminService.get_security_log_stats(db)
