"""
Fraud reporting, email logs, and audit logs models
"""
from sqlalchemy import Column, BigInteger, String, TIMESTAMP, Enum, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum


class FraudType(str, enum.Enum):
    phishing = "phishing"
    fake_account = "fake_account"
    wrong_identity = "wrong_identity"
    unauthorized = "unauthorized"
    other = "other"


class ReportStatus(str, enum.Enum):
    pending = "pending"
    investigating = "investigating"
    confirmed = "confirmed"
    dismissed = "dismissed"


class Severity(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class FraudReport(Base):
    __tablename__ = "fraud_reports"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    reporter_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    reported_upi = Column(String(255), nullable=False, index=True)
    reported_user_id = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    transaction_id = Column(BigInteger, ForeignKey("transactions.id", ondelete="SET NULL"), nullable=True)
    fraud_type = Column(Enum(FraudType), nullable=False)
    description = Column(Text, nullable=False)
    evidence_urls = Column(JSON, nullable=True)
    status = Column(Enum(ReportStatus), default=ReportStatus.pending, index=True)
    severity = Column(Enum(Severity), default=Severity.medium)
    reported_at = Column(TIMESTAMP, server_default=func.now(), index=True)
    resolved_at = Column(TIMESTAMP, nullable=True)
    
    # Relationships
    reporter = relationship("User", foreign_keys=[reporter_id], back_populates="fraud_reports_made")
    reported_user = relationship("User", foreign_keys=[reported_user_id])
    transaction = relationship("Transaction", back_populates="fraud_reports")


class EmailStatus(str, enum.Enum):
    queued = "queued"
    sent = "sent"
    failed = "failed"
    bounced = "bounced"


class EmailLog(Base):
    __tablename__ = "email_logs"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    recipient_email = Column(String(255), nullable=False)
    email_type = Column(String(100), nullable=False, index=True)
    subject = Column(String(255), nullable=False)
    status = Column(Enum(EmailStatus), default=EmailStatus.queued, index=True)
    sent_at = Column(TIMESTAMP, nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())


class AuditRiskLevel(str, enum.Enum):
    info = "info"
    warning = "warning"
    critical = "critical"


class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    action = Column(String(100), nullable=False, index=True)
    entity_type = Column(String(50), nullable=True, index=True)
    entity_id = Column(BigInteger, nullable=True, index=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(500), nullable=True)
    details_encrypted = Column(Text, nullable=True)
    risk_level = Column(Enum(AuditRiskLevel), default=AuditRiskLevel.info)
    created_at = Column(TIMESTAMP, server_default=func.now(), index=True)