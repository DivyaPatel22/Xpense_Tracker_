"""User profile routes."""
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User, Category, Tag, Notification
from app.schemas.user import UserResponse, UserUpdateRequest, UserSettingsUpdateRequest, UserSettingsResponse, ChangePasswordRequest
from app.schemas.common import MessageResponse, CategoryResponse, CategoryCreateRequest, CategoryUpdateRequest, TagResponse, TagCreateRequest, NotificationResponse
from app.utils.auth import hash_password, verify_password

router = APIRouter()


@router.get("/users/me", response_model=UserResponse, tags=["users"])
async def get_profile(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)


@router.put("/users/me", response_model=UserResponse, tags=["users"])
async def update_profile(request: UserUpdateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    for f in ["name", "avatar_url", "theme", "language", "date_format", "currency"]:
        v = getattr(request, f)
        if v is not None:
            setattr(current_user, f, v)
    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.put("/users/me/password", response_model=MessageResponse, tags=["users"])
async def change_password(request: ChangePasswordRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not current_user.password_hash or not verify_password(request.old_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Old password is incorrect")
    current_user.password_hash = hash_password(request.new_password)
    db.commit()
    return {"message": "Password updated successfully"}


@router.put("/users/me/settings", response_model=UserSettingsResponse, tags=["users"])
async def update_settings(request: UserSettingsUpdateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    for f in ["currency", "theme", "language", "date_format"]:
        v = getattr(request, f)
        if v:
            setattr(current_user, f, v)
    db.commit()
    db.refresh(current_user)
    return UserSettingsResponse.model_validate(current_user)


@router.delete("/users/me", response_model=MessageResponse, tags=["users"])
async def delete_account(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.delete(current_user)
    db.commit()
    return {"message": "Account deleted successfully"}


# ── Categories ───────────────────────────────────────────────────

@router.get("/categories", response_model=List[CategoryResponse], tags=["categories"])
async def list_categories(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cats = db.query(Category).filter((Category.user_id == current_user.id) | (Category.is_default == True)).all()
    return [CategoryResponse.model_validate(c) for c in cats]


@router.post("/categories", response_model=CategoryResponse, tags=["categories"], status_code=201)
async def create_category(request: CategoryCreateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cat = Category(user_id=current_user.id, name=request.name, type=request.type, color=request.color, icon=request.icon)
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return CategoryResponse.model_validate(cat)


@router.put("/categories/{category_id}", response_model=CategoryResponse, tags=["categories"])
async def update_category(category_id: str, request: CategoryUpdateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cat = db.query(Category).filter(Category.id == category_id, Category.user_id == current_user.id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    for f in ["name", "type", "color", "icon"]:
        v = getattr(request, f)
        if v is not None:
            setattr(cat, f, v)
    db.commit()
    db.refresh(cat)
    return CategoryResponse.model_validate(cat)


@router.delete("/categories/{category_id}", response_model=MessageResponse, tags=["categories"])
async def delete_category(category_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cat = db.query(Category).filter(Category.id == category_id, Category.user_id == current_user.id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    if cat.is_default:
        raise HTTPException(status_code=400, detail="Cannot delete default categories")
    db.delete(cat)
    db.commit()
    return {"message": "Category deleted successfully"}


# ── Tags ─────────────────────────────────────────────────────────

@router.get("/tags", response_model=List[TagResponse], tags=["tags"])
async def list_tags(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return [TagResponse.model_validate(t) for t in db.query(Tag).filter(Tag.user_id == current_user.id).all()]


@router.post("/tags", response_model=TagResponse, tags=["tags"], status_code=201)
async def create_tag(request: TagCreateRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    tag = Tag(user_id=current_user.id, name=request.name)
    db.add(tag)
    db.commit()
    db.refresh(tag)
    return TagResponse.model_validate(tag)


@router.delete("/tags/{tag_id}", response_model=MessageResponse, tags=["tags"])
async def delete_tag(tag_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    tag = db.query(Tag).filter(Tag.id == tag_id, Tag.user_id == current_user.id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    db.delete(tag)
    db.commit()
    return {"message": "Tag deleted successfully"}


# ── Notifications ────────────────────────────────────────────────

@router.get("/notifications", response_model=List[NotificationResponse], tags=["notifications"])
async def list_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return [NotificationResponse.model_validate(n) for n in db.query(Notification).filter(Notification.user_id == current_user.id).order_by(Notification.created_at.desc()).limit(50).all()]
