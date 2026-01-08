"""
User and related models
Includes users, auth tokens, preferences, and trusted locations
"""
from sqlalchemy import Column, BigInteger, String, Boolean, DECIMAL, TIMESTAMP, Enum, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum


class User(Base):
    __tablename__ = "users"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    upi_id = Column(String(255), unique=True, nullable=False, index=True)
    phone = Column(String(20), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    full_name = Column(String(255), nullable=False)
    password_hash = Column(String(255), nullable=False)
    is_verified = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    trust_score = Column(DECIMAL(5, 2), default=50.00, index=True)
    account_created_at = Column(TIMESTAMP, server_default=func.now())
    last_login = Column(TIMESTAMP, nullable=True)
    profile_picture_url = Column(String(500), nullable=True)
    guardian_mode = Column(Boolean, default=False)
    guardian_email = Column(String(255), nullable=True)
    elderly_mode = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())
    
    # Relationships
    auth_tokens = relationship("AuthToken", back_populates="user", cascade="all, delete-orphan")
    preferences = relationship("UserPreference", back_populates="user", uselist=False, cascade="all, delete-orphan")
    trusted_locations = relationship("TrustedLocation", back_populates="user", cascade="all, delete-orphan")
    sent_transactions = relationship("Transaction", foreign_keys="Transaction.sender_id", back_populates="sender")
    received_transactions = relationship("Transaction", foreign_keys="Transaction.receiver_id", back_populates="receiver")
    fraud_reports_made = relationship("FraudReport", foreign_keys="FraudReport.reporter_id", back_populates="reporter")


class TokenType(str, enum.Enum):
    refresh = "refresh"
    otp = "otp"
    email_verification = "email_verification"


class AuthToken(Base):
    __tablename__ = "auth_tokens"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token_type = Column(Enum(TokenType), nullable=False)
    token_value = Column(String(500), nullable=False)
    expires_at = Column(TIMESTAMP, nullable=False, index=True)
    is_used = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="auth_tokens")


class Theme(str, enum.Enum):
    light = "light"
    dark = "dark"


class UserPreference(Base):
    __tablename__ = "user_preferences"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    theme = Column(Enum(Theme), default=Theme.light)
    email_notifications = Column(Boolean, default=True)
    sms_notifications = Column(Boolean, default=True)
    safe_mode = Column(Boolean, default=False)
    location_tracking = Column(Boolean, default=True)
    transaction_limit = Column(DECIMAL(10, 2), default=10000.00)
    require_token_above = Column(DECIMAL(10, 2), default=5000.00)
    
    # Relationships
    user = relationship("User", back_populates="preferences")


class TrustedLocation(Base):
    __tablename__ = "trusted_locations"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=True)
    country = Column(String(100), nullable=False)
    is_primary = Column(Boolean, default=False)
    added_at = Column(TIMESTAMP, server_default=func.now())
    last_used = Column(TIMESTAMP, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="trusted_locations")