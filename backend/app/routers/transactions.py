"""
Transaction routes: create, verify, token management, history
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, and_, or_
from datetime import datetime, timedelta
from typing import List, Optional
from uuid import uuid4
from ..database import get_db
from ..models.transaction import Transaction, TransactionStatus, RiskLevel, TransactionHistory, TransactionAction, TokenizedIntent
from ..models.user import User
from ..services.ai_risk_engine import AIRiskEngine
from ..services.email_service import EmailService
from ..utils.security import generate_token
from ..models.fraud_report import AuditLog, AuditRiskLevel
from pydantic import BaseModel

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])


# Schemas
class SearchUPIRequest(BaseModel):
    upi_id: str


class TransactionCreateRequest(BaseModel):
    sender_upi: str
    receiver_upi: str
    amount: float
    purpose: Optional[str] = None
    notes: Optional[str] = None
    sender_city: Optional[str] = None
    receiver_city: Optional[str] = None


class TokenDenyRequest(BaseModel):
    token: str
    user_id: int


@router.post("/search-upi")
async def search_upi(data: SearchUPIRequest, db: Session = Depends(get_db)):
    """
    Search and verify UPI ID before transaction
    Returns user info and trust score
    """
    user = db.query(User).filter(User.upi_id == data.upi_id).first()
    
    if not user:
        return {
            "found": False,
            "message": "UPI ID not found in TruePayID network"
        }
    
    # Get fraud report count
    from ..models.fraud_report import FraudReport
    fraud_count = db.query(FraudReport).filter(
        FraudReport.reported_upi == data.upi_id
    ).count()
    
    # Get recent transaction count
    recent_tx_count = db.query(Transaction).filter(
        Transaction.receiver_upi == data.upi_id,
        Transaction.initiated_at >= datetime.utcnow() - timedelta(days=30)
    ).count()
    
    return {
        "found": True,
        "user": {
            "upi_id": user.upi_id,
            "full_name": user.full_name,
            "trust_score": float(user.trust_score),
            "account_age_days": (datetime.utcnow() - user.account_created_at).days,
            "fraud_reports": fraud_count,
            "recent_transactions": recent_tx_count,
            "is_verified": user.is_verified
        }
    }


@router.post("/create")
async def create_transaction(data: TransactionCreateRequest, db: Session = Depends(get_db)):
    """
    Create a new transaction with AI risk analysis
    Generates token if high risk or high amount
    """
    # Get sender and receiver
    sender = db.query(User).filter(User.upi_id == data.sender_upi).first()
    receiver = db.query(User).filter(User.upi_id == data.receiver_upi).first()
    
    if not sender:
        raise HTTPException(status_code=404, detail="Sender not found")
    if not receiver:
        raise HTTPException(status_code=404, detail="Receiver not found")
    
    # Calculate risk using AI engine
    risk_engine = AIRiskEngine(db)
    risk_score, risk_level, ai_prediction, ai_confidence = risk_engine.calculate_risk_score(
        sender_upi=data.sender_upi,
        receiver_upi=data.receiver_upi,
        amount=data.amount,
        sender_city=data.sender_city,
        receiver_city=data.receiver_city
    )
    
    # Check location match
    location_match = True
    if data.sender_city and data.receiver_city:
        location_match = (data.sender_city == data.receiver_city)
    
    # Create transaction
    transaction = Transaction(
        transaction_uuid=str(uuid4()),
        sender_upi=data.sender_upi,
        receiver_upi=data.receiver_upi,
        sender_id=sender.id,
        receiver_id=receiver.id,
        amount=data.amount,
        purpose=data.purpose,
        notes=data.notes,
        status=TransactionStatus.initiated,
        risk_level=risk_level,
        risk_score=risk_score,
        ai_prediction=ai_prediction,
        ai_confidence=ai_confidence,
        sender_city=data.sender_city,
        receiver_city=data.receiver_city,
        location_match=location_match
    )
    db.add(transaction)
    db.flush()
    
    # Add transaction history
    history = TransactionHistory(
        transaction_id=transaction.id,
        action=TransactionAction.created,
        actor_id=sender.id,
        details={"risk_score": risk_score, "risk_level": risk_level.value}
    )
    db.add(history)
    
    # Determine if token is needed
    require_token = False
    if sender.preferences and data.amount >= float(sender.preferences.require_token_above):
        require_token = True
    elif risk_level in [RiskLevel.high, RiskLevel.critical]:
        require_token = True
    
    token_data = None
    if require_token:
        # Generate tokenized intent
        token = generate_token(32)
        countdown = 300  # 5 minutes
        expires_at = datetime.utcnow() + timedelta(seconds=countdown)
        
        tokenized_intent = TokenizedIntent(
            transaction_id=transaction.id,
            token=token,
            sender_id=sender.id,
            receiver_id=receiver.id,
            amount=data.amount,
            countdown_seconds=countdown,
            expires_at=expires_at
        )
        db.add(tokenized_intent)
        
        # Update transaction status
        transaction.status = TransactionStatus.pending
        
        # Add history
        token_history = TransactionHistory(
            transaction_id=transaction.id,
            action=TransactionAction.token_generated,
            actor_id=sender.id,
            details={"token": token, "countdown": countdown}
        )
        db.add(token_history)
        
        token_data = {
            "token": token,
            "countdown_seconds": countdown,
            "expires_at": expires_at.isoformat()
        }
        
        # Send token countdown email
        email_service = EmailService(db)
        email_service.send_token_countdown(
            sender.email,
            sender.full_name,
            float(data.amount),
            countdown // 60,
            token,
            sender.id
        )
    
    # Create audit log
    audit = AuditLog(
        user_id=sender.id,
        action="transaction_created",
        entity_type="transaction",
        entity_id=transaction.id,
        risk_level=AuditRiskLevel.warning if risk_level in [RiskLevel.high, RiskLevel.critical] else AuditRiskLevel.info
    )
    db.add(audit)
    
    db.commit()
    
    # Send transaction initiated email
    email_service = EmailService(db)
    email_service.send_transaction_initiated(
        sender.email,
        sender.full_name,
        float(data.amount),
        data.receiver_upi,
        transaction.transaction_uuid,
        sender.id
    )
    
    # Send high-risk warning if needed
    if risk_level in [RiskLevel.high, RiskLevel.critical]:
        email_service.send_high_risk_warning(
            sender.email,
            sender.full_name,
            float(data.amount),
            data.receiver_upi,
            float(risk_score),
            sender.id
        )
    
    return {
        "transaction_id": transaction.transaction_uuid,
        "status": transaction.status.value,
        "risk_score": float(risk_score),
        "risk_level": risk_level.value,
        "ai_prediction": ai_prediction,
        "ai_confidence": float(ai_confidence),
        "location_match": location_match,
        "requires_token": require_token,
        "token": token_data
    }


@router.post("/deny-token")
async def deny_token(data: TokenDenyRequest, db: Session = Depends(get_db)):
    """
    Deny a transaction using token during countdown
    """
    # Find token
    token_intent = db.query(TokenizedIntent).filter(
        TokenizedIntent.token == data.token,
        TokenizedIntent.is_denied == False,
        TokenizedIntent.is_completed == False,
        TokenizedIntent.expires_at > datetime.utcnow()
    ).first()
    
    if not token_intent:
        raise HTTPException(status_code=404, detail="Token not found or expired")
    
    # Verify user has permission to deny
    if data.user_id not in [token_intent.sender_id, token_intent.receiver_id]:
        raise HTTPException(status_code=403, detail="Not authorized to deny this transaction")
    
    # Mark as denied
    token_intent.is_denied = True
    token_intent.denied_at = datetime.utcnow()
    token_intent.denied_by = data.user_id
    
    # Update transaction status
    transaction = token_intent.transaction
    transaction.status = TransactionStatus.denied
    transaction.cancelled_at = datetime.utcnow()
    
    # Add history
    history = TransactionHistory(
        transaction_id=transaction.id,
        action=TransactionAction.denied,
        actor_id=data.user_id,
        details={"denied_via": "token"}
    )
    db.add(history)
    
    # Create audit log
    audit = AuditLog(
        user_id=data.user_id,
        action="transaction_denied",
        entity_type="transaction",
        entity_id=transaction.id,
        risk_level=AuditRiskLevel.warning
    )
    db.add(audit)
    
    db.commit()
    
    # Send denial email to both parties
    email_service = EmailService(db)
    sender = db.query(User).filter(User.id == token_intent.sender_id).first()
    
    email_service.send_transaction_denied(
        sender.email,
        sender.full_name,
        float(token_intent.amount),
        transaction.transaction_uuid,
        sender.id
    )
    
    return {
        "message": "Transaction denied successfully",
        "transaction_id": transaction.transaction_uuid,
        "status": transaction.status.value
    }


@router.get("/history/{user_id}")
async def get_transaction_history(
    user_id: int,
    role: str = "sender",  # sender or receiver
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    """
    Get transaction history with filters
    """
    # Build query
    query = db.query(Transaction)
    
    if role == "sender":
        query = query.filter(Transaction.sender_id == user_id)
    else:
        query = query.filter(Transaction.receiver_id == user_id)
    
    # Apply filters
    if status:
        query = query.filter(Transaction.status == status)
    
    if risk_level:
        query = query.filter(Transaction.risk_level == risk_level)
    
    if start_date:
        query = query.filter(Transaction.initiated_at >= datetime.fromisoformat(start_date))
    
    if end_date:
        query = query.filter(Transaction.initiated_at <= datetime.fromisoformat(end_date))
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    transactions = query.order_by(desc(Transaction.initiated_at)).offset(offset).limit(limit).all()
    
    # Format response
    result = []
    for tx in transactions:
        result.append({
            "id": tx.transaction_uuid,
            "sender_upi": tx.sender_upi,
            "receiver_upi": tx.receiver_upi,
            "amount": float(tx.amount),
            "status": tx.status.value,
            "risk_level": tx.risk_level.value,
            "risk_score": float(tx.risk_score),
            "initiated_at": tx.initiated_at.isoformat(),
            "completed_at": tx.completed_at.isoformat() if tx.completed_at else None,
            "has_token": tx.tokenized_intent is not None
        })
    
    return {
        "total": total,
        "transactions": result,
        "limit": limit,
        "offset": offset
    }


@router.get("/details/{transaction_uuid}")
async def get_transaction_details(transaction_uuid: str, db: Session = Depends(get_db)):
    """
    Get detailed transaction information including history
    """
    transaction = db.query(Transaction).filter(
        Transaction.transaction_uuid == transaction_uuid
    ).first()
    
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Get history
    history = db.query(TransactionHistory).filter(
        TransactionHistory.transaction_id == transaction.id
    ).order_by(TransactionHistory.timestamp).all()
    
    history_data = [
        {
            "action": h.action.value,
            "timestamp": h.timestamp.isoformat(),
            "details": h.details
        }
        for h in history
    ]
    
    # Get token info if exists
    token_info = None
    if transaction.tokenized_intent:
        token_info = {
            "token": transaction.tokenized_intent.token,
            "countdown_seconds": transaction.tokenized_intent.countdown_seconds,
            "expires_at": transaction.tokenized_intent.expires_at.isoformat(),
            "is_denied": transaction.tokenized_intent.is_denied,
            "is_completed": transaction.tokenized_intent.is_completed
        }
    
    return {
        "transaction_uuid": transaction.transaction_uuid,
        "sender_upi": transaction.sender_upi,
        "receiver_upi": transaction.receiver_upi,
        "amount": float(transaction.amount),
        "status": transaction.status.value,
        "risk_level": transaction.risk_level.value,
        "risk_score": float(transaction.risk_score),
        "ai_prediction": transaction.ai_prediction,
        "ai_confidence": float(transaction.ai_confidence) if transaction.ai_confidence else None,
        "location_match": transaction.location_match,
        "sender_city": transaction.sender_city,
        "receiver_city": transaction.receiver_city,
        "purpose": transaction.purpose,
        "notes": transaction.notes,
        "initiated_at": transaction.initiated_at.isoformat(),
        "completed_at": transaction.completed_at.isoformat() if transaction.completed_at else None,
        "token": token_info,
        "history": history_data
    }