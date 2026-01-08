"""
Authentication routes: signup, login, OTP verification, token refresh
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Dict
from ..database import get_db
from ..models.user import User, AuthToken, TokenType, UserPreference
from ..utils.security import hash_password, verify_password, create_access_token, create_refresh_token, generate_otp, decode_token
from ..services.email_service import EmailService
from ..models.fraud_report import AuditLog, AuditRiskLevel
from pydantic import BaseModel, EmailStr

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


# Pydantic schemas
class SignupRequest(BaseModel):
    upi_id: str
    phone: str
    email: EmailStr
    full_name: str
    password: str


class LoginRequest(BaseModel):
    login: str  # Can be email, phone, or UPI ID
    password: str


class OTPVerifyRequest(BaseModel):
    user_id: int
    otp: str


class TokenRefreshRequest(BaseModel):
    refresh_token: str


@router.post("/signup")
async def signup(data: SignupRequest, request: Request, db: Session = Depends(get_db)):
    """
    Register a new user
    Creates user, sends verification OTP via email
    """
    # Check if user already exists
    existing = db.query(User).filter(
        (User.upi_id == data.upi_id) |
        (User.phone == data.phone) |
        (User.email == data.email)
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this UPI ID, phone, or email already exists"
        )
    
    # Create user
    user = User(
        upi_id=data.upi_id,
        phone=data.phone,
        email=data.email,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        is_verified=False
    )
    db.add(user)
    db.flush()
    
    # Create default preferences
    preferences = UserPreference(user_id=user.id)
    db.add(preferences)
    
    # Generate OTP
    otp = generate_otp()
    otp_expires = datetime.utcnow() + timedelta(minutes=10)
    
    # Save OTP token
    otp_token = AuthToken(
        user_id=user.id,
        token_type=TokenType.otp,
        token_value=hash_password(otp),
        expires_at=otp_expires
    )
    db.add(otp_token)
    
    # Create audit log
    audit = AuditLog(
        user_id=user.id,
        action="signup",
        entity_type="user",
        entity_id=user.id,
        ip_address=request.client.host,
        risk_level=AuditRiskLevel.info
    )
    db.add(audit)
    
    db.commit()
    
    # Send verification email
    email_service = EmailService(db)
    email_service.send_signup_verification(user.email, user.full_name, otp, user.id)
    
    return {
        "message": "Signup successful. Please check your email for OTP.",
        "user_id": user.id,
        "email": user.email
    }


@router.post("/verify-otp")
async def verify_otp(data: OTPVerifyRequest, db: Session = Depends(get_db)):
    """
    Verify OTP and activate user account
    """
    user = db.query(User).filter(User.id == data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Find valid OTP
    otp_token = db.query(AuthToken).filter(
        AuthToken.user_id == data.user_id,
        AuthToken.token_type == TokenType.otp,
        AuthToken.is_used == False,
        AuthToken.expires_at > datetime.utcnow()
    ).first()
    
    if not otp_token:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    # Verify OTP
    if not verify_password(data.otp, otp_token.token_value):
        raise HTTPException(status_code=400, detail="Incorrect OTP")
    
    # Mark user as verified
    user.is_verified = True
    otp_token.is_used = True
    db.commit()
    
    return {"message": "Email verified successfully. You can now login."}


@router.post("/login")
async def login(data: LoginRequest, request: Request, db: Session = Depends(get_db)):
    """
    Login with email/phone/UPI ID and password
    Returns access and refresh tokens
    """
    # Find user by email, phone, or UPI ID
    user = db.query(User).filter(
        (User.email == data.login) |
        (User.phone == data.login) |
        (User.upi_id == data.login)
    ).first()
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password
    if not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Check if verified
    if not user.is_verified:
        raise HTTPException(status_code=403, detail="Please verify your email first")
    
    # Check if active
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is disabled")
    
    # Update last login
    user.last_login = datetime.utcnow()
    
    # Create tokens
    access_token = create_access_token({"sub": str(user.id), "upi_id": user.upi_id})
    refresh_token = create_refresh_token({"sub": str(user.id)})

    
    
    # Save refresh token
    refresh_token_entry = AuthToken(
        user_id=user.id,
        token_type=TokenType.refresh,
        token_value=refresh_token,
        expires_at=datetime.utcnow() + timedelta(days=7)
    )
    db.add(refresh_token_entry)
    
    # Create audit log
    audit = AuditLog(
        user_id=user.id,
        action="login",
        entity_type="user",
        entity_id=user.id,
        ip_address=request.client.host,
        risk_level=AuditRiskLevel.info
    )
    db.add(audit)
    
    db.commit()
    
    # Send login alert email
    email_service = EmailService(db)
    email_service.send_login_alert(user.email, user.full_name, request.client.host, user.id)
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "upi_id": user.upi_id,
            "email": user.email,
            "full_name": user.full_name,
            "trust_score": float(user.trust_score)
        }
    }


@router.post("/refresh")
async def refresh_token(data: TokenRefreshRequest, db: Session = Depends(get_db)):
    """
    Refresh access token using refresh token
    """
    # Decode refresh token
    payload = decode_token(data.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    
    user_id = int(payload.get("sub"))
    
    # Verify refresh token in database
    token_entry = db.query(AuthToken).filter(
        AuthToken.user_id == user_id,
        AuthToken.token_type == TokenType.refresh,
        AuthToken.token_value == data.refresh_token,
        AuthToken.is_used == False,
        AuthToken.expires_at > datetime.utcnow()
    ).first()
    
    if not token_entry:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
    
    # Get user
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")
    
    # Create new access token
    access_token = create_access_token({"sub": str(user.id), "upi_id": user.upi_id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.post("/logout")
async def logout(refresh_token: str, db: Session = Depends(get_db)):
    """
    Logout by invalidating refresh token
    """
    # Mark refresh token as used
    token_entry = db.query(AuthToken).filter(
        AuthToken.token_value == refresh_token,
        AuthToken.token_type == TokenType.refresh
    ).first()
    
    if token_entry:
        token_entry.is_used = True
        db.commit()
    
    return {"message": "Logged out successfully"}