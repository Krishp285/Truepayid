"""
Transaction and related models
Includes transactions, transaction history, and tokenized intents
"""
from sqlalchemy import Column, BigInteger, String, DECIMAL, TIMESTAMP, Enum, ForeignKey, Text, Boolean, Integer, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum


class TransactionStatus(str, enum.Enum):
    initiated = "initiated"
    pending = "pending"
    completed = "completed"
    cancelled = "cancelled"
    denied = "denied"
    flagged = "flagged"


class RiskLevel(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    transaction_uuid = Column(String(36), unique=True, nullable=False, index=True)
    sender_upi = Column(String(255), nullable=False, index=True)
    receiver_upi = Column(String(255), nullable=False, index=True)
    sender_id = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    receiver_id = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    amount = Column(DECIMAL(10, 2), nullable=False)
    status = Column(Enum(TransactionStatus), default=TransactionStatus.initiated, index=True)
    risk_level = Column(Enum(RiskLevel), default=RiskLevel.low, index=True)
    risk_score = Column(DECIMAL(5, 2), default=0.00)
    sender_city = Column(String(100), nullable=True)
    receiver_city = Column(String(100), nullable=True)
    location_match = Column(Boolean, default=True)
    ai_prediction = Column(String(50), nullable=True)
    ai_confidence = Column(DECIMAL(5, 2), nullable=True)
    notes = Column(Text, nullable=True)
    purpose = Column(String(255), nullable=True)
    initiated_at = Column(TIMESTAMP, server_default=func.now(), index=True)
    completed_at = Column(TIMESTAMP, nullable=True)
    cancelled_at = Column(TIMESTAMP, nullable=True)
    
    # Relationships
    sender = relationship("User", foreign_keys=[sender_id], back_populates="sent_transactions")
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="received_transactions")
    history = relationship("TransactionHistory", back_populates="transaction", cascade="all, delete-orphan")
    tokenized_intent = relationship("TokenizedIntent", back_populates="transaction", uselist=False, cascade="all, delete-orphan")
    fraud_reports = relationship("FraudReport", back_populates="transaction")


class TransactionAction(str, enum.Enum):
    created = "created"
    risk_calculated = "risk_calculated"
    token_generated = "token_generated"
    approved = "approved"
    denied = "denied"
    completed = "completed"
    cancelled = "cancelled"


class TransactionHistory(Base):
    __tablename__ = "transaction_history"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    transaction_id = Column(BigInteger, ForeignKey("transactions.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(Enum(TransactionAction), nullable=False)
    actor_id = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    details = Column(JSON, nullable=True)
    timestamp = Column(TIMESTAMP, server_default=func.now(), index=True)
    
    # Relationships
    transaction = relationship("Transaction", back_populates="history")


class TokenizedIntent(Base):
    __tablename__ = "tokenized_intents"
    
    id = Column(BigInteger, primary_key=True, autoincrement=True)
    transaction_id = Column(BigInteger, ForeignKey("transactions.id", ondelete="CASCADE"), unique=True, nullable=False)
    token = Column(String(64), unique=True, nullable=False, index=True)
    sender_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    receiver_id = Column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    amount = Column(DECIMAL(10, 2), nullable=False)
    countdown_seconds = Column(Integer, default=300)
    expires_at = Column(TIMESTAMP, nullable=False, index=True)
    is_denied = Column(Boolean, default=False)
    is_completed = Column(Boolean, default=False)
    denied_at = Column(TIMESTAMP, nullable=True)
    denied_by = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    
    # Relationships
    transaction = relationship("Transaction", back_populates="tokenized_intent")
    sender = relationship("User", foreign_keys=[sender_id])
    receiver = relationship("User", foreign_keys=[receiver_id])
    denier = relationship("User", foreign_keys=[denied_by])