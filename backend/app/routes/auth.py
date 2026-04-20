"""Authentication routes with Google OAuth support."""
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.database import get_db
from app.models import User, PasswordReset
from app.config import get_settings
from app.utils.auth import (
    hash_password, verify_password, validate_password_strength,
    create_access_token, create_refresh_token, decode_token,
    generate_reset_token, verify_google_id_token,
    build_google_oauth_url, exchange_google_code,
)
from app.services.email_service import send_password_reset_email, send_welcome_email
from app.schemas.auth import (
    RegisterRequest, LoginRequest, GoogleIdTokenRequest,
    ForgotPasswordRequest, ResetPasswordRequest, RefreshTokenRequest,
    TokenResponse, AuthUserResponse, AuthResponse, GoogleAuthUrlResponse,
)

router = APIRouter()
settings = get_settings()


def _user_response(user: User) -> AuthUserResponse:
    return AuthUserResponse(
        id=user.id, name=user.name, email=user.email,
        role=user.role, avatar_url=user.avatar_url,
        currency=user.currency, created_at=user.created_at,
    )


# ── Register ─────────────────────────────────────────────────────

@router.post("/register", response_model=AuthResponse, status_code=201)
async def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new user with email and password."""
    if not validate_password_strength(request.password):
        raise HTTPException(status_code=422, detail="Password must be 8+ chars with uppercase, lowercase, digit, and special character")

    if db.query(User).filter(User.email == request.email).first():
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(name=request.name, email=request.email, password_hash=hash_password(request.password), role="user")
    try:
        db.add(user)
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Email already registered")

    send_welcome_email(user.email, user.name)
    return AuthResponse(
        user=_user_response(user),
        tokens=TokenResponse(access_token=create_access_token(user.id), refresh_token=create_refresh_token(user.id)),
    )


# ── Login ────────────────────────────────────────────────────────

@router.post("/login", response_model=AuthResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    """Login with email and password."""
    user = db.query(User).filter(User.email == request.email).first()
    if not user or not user.password_hash or not verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")
    return AuthResponse(
        user=_user_response(user),
        tokens=TokenResponse(access_token=create_access_token(user.id), refresh_token=create_refresh_token(user.id)),
    )


# ── Google OAuth: ID Token (frontend button) ────────────────────

@router.post("/google", response_model=AuthResponse)
async def google_id_token_login(request: GoogleIdTokenRequest, db: Session = Depends(get_db)):
    """Login/register with Google ID token from frontend Sign-In button."""
    claims = verify_google_id_token(request.token)
    if not claims:
        raise HTTPException(status_code=401, detail="Invalid Google token")

    email = claims.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Email not found in Google token")

    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(
            name=claims.get("name", email.split("@")[0]),
            email=email,
            password_hash=None,  # OAuth-only user, no password
            avatar_url=claims.get("picture"),
            oauth_provider="google",
            oauth_id=claims.get("sub"),
            role="user",
        )
        try:
            db.add(user)
            db.commit()
            db.refresh(user)
        except IntegrityError:
            db.rollback()
            user = db.query(User).filter(User.email == email).first()
        send_welcome_email(user.email, user.name)

    return AuthResponse(
        user=_user_response(user),
        tokens=TokenResponse(access_token=create_access_token(user.id), refresh_token=create_refresh_token(user.id)),
    )


# ── Google OAuth: Authorization Code Flow ────────────────────────

@router.get("/google/url", response_model=GoogleAuthUrlResponse)
async def get_google_auth_url():
    """Get Google OAuth2 authorization URL for redirect flow."""
    return GoogleAuthUrlResponse(auth_url=build_google_oauth_url())


@router.get("/google/callback")
async def google_callback(code: str, db: Session = Depends(get_db)):
    """Handle Google OAuth2 callback with authorization code."""
    try:
        user_info = await exchange_google_code(code)
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))
        
    if not user_info or "email" not in user_info:
        raise HTTPException(status_code=401, detail="Google authentication failed: Email not found in user info")

    email = user_info["email"]
    user = db.query(User).filter(User.email == email).first()

    if not user:
        user = User(
            name=user_info.get("name", email.split("@")[0]),
            email=email,
            password_hash=None,
            avatar_url=user_info.get("picture"),
            oauth_provider="google",
            oauth_id=user_info.get("id"),
            role="user",
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        send_welcome_email(user.email, user.name)

    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)

    # Redirect to frontend with tokens
    return RedirectResponse(
        url=f"{settings.FRONTEND_URL}/auth/callback?access_token={access_token}&refresh_token={refresh_token}"
    )


# ── Refresh Token ────────────────────────────────────────────────

@router.post("/refresh-token", response_model=TokenResponse)
async def refresh_access_token(request: RefreshTokenRequest, db: Session = Depends(get_db)):
    payload = decode_token(request.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    user = db.query(User).filter(User.id == payload.get("sub")).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return TokenResponse(access_token=create_access_token(user.id), refresh_token=request.refresh_token)


# ── Logout ───────────────────────────────────────────────────────

@router.post("/logout")
async def logout():
    return {"message": "Logged out successfully"}


# ── Forgot Password ─────────────────────────────────────────────

@router.post("/forgot-password")
async def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        return {"message": "If email exists, reset link has been sent"}
    token = generate_reset_token()
    db.add(PasswordReset(user_id=user.id, token_hash=hash_password(token), expires_at=datetime.utcnow() + timedelta(hours=1)))
    db.commit()
    send_password_reset_email(user.email, f"{settings.FRONTEND_URL}/reset-password?token={token}")
    return {"message": "If email exists, reset link has been sent"}


# ── Reset Password ──────────────────────────────────────────────

@router.post("/reset-password")
async def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    resets = db.query(PasswordReset).all()
    pr = None
    for r in resets:
        if verify_password(request.token, r.token_hash):
            pr = r
            break
    if not pr:
        raise HTTPException(status_code=400, detail="Invalid reset token")
    if datetime.utcnow() > pr.expires_at:
        db.delete(pr)
        db.commit()
        raise HTTPException(status_code=400, detail="Reset token has expired")
    user = db.query(User).filter(User.id == pr.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not validate_password_strength(request.new_password):
        raise HTTPException(status_code=422, detail="Password must be 8+ chars with uppercase, lowercase, digit, and special character")
    user.password_hash = hash_password(request.new_password)
    db.delete(pr)
    db.commit()
    return {"message": "Password reset successfully"}
