"""
Fraud reporting routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional, List
from ..database import get_db
from ..models.fraud_report import FraudReport, FraudType, ReportStatus, Severity
from ..models.user import User
from ..models.transaction import Transaction
from pydantic import BaseModel

router = APIRouter(prefix="/api/fraud", tags=["Fraud Reports"])


class CreateReportRequest(BaseModel):
    reported_upi: str
    fraud_type: str
    description: str
    transaction_id: Optional[str] = None


@router.post("/report")
async def create_fraud_report(
    data: CreateReportRequest,
    reporter_id: int,
    db: Session = Depends(get_db)
):
    """Submit a fraud report"""
    
    # Get reporter
    reporter = db.query(User).filter(User.id == reporter_id).first()
    if not reporter:
        raise HTTPException(status_code=404, detail="Reporter not found")
    
    # Get reported user if exists
    reported_user = db.query(User).filter(
        User.upi_id == data.reported_upi
    ).first()
    
    # Get transaction if provided
    transaction = None
    if data.transaction_id:
        transaction = db.query(Transaction).filter(
            Transaction.transaction_uuid == data.transaction_id
        ).first()
    
    # Create report
    report = FraudReport(
        reporter_id=reporter_id,
        reported_upi=data.reported_upi,
        reported_user_id=reported_user.id if reported_user else None,
        transaction_id=transaction.id if transaction else None,
        fraud_type=FraudType[data.fraud_type],
        description=data.description,
        status=ReportStatus.pending,
        severity=Severity.medium
    )
    
    db.add(report)
    
    # Update reported user's trust score if they exist
    if reported_user:
        reported_user.trust_score = max(0, float(reported_user.trust_score) - 5.0)
    
    db.commit()
    
    return {
        "message": "Fraud report submitted successfully",
        "report_id": report.id
    }


@router.get("/reports/{user_id}")
async def get_user_reports(
    user_id: int,
    report_type: str = "made",  # made or received
    db: Session = Depends(get_db)
):
    """Get fraud reports made by or against a user"""
    
    if report_type == "made":
        reports = db.query(FraudReport).filter(
            FraudReport.reporter_id == user_id
        ).all()
    else:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        reports = db.query(FraudReport).filter(
            FraudReport.reported_upi == user.upi_id
        ).all()
    
    return {
        "reports": [
            {
                "id": r.id,
                "reported_upi": r.reported_upi,
                "fraud_type": r.fraud_type.value,
                "description": r.description,
                "status": r.status.value,
                "severity": r.severity.value,
                "reported_at": r.reported_at.isoformat()
            }
            for r in reports
        ]
    }


@router.get("/stats/{upi_id}")
async def get_fraud_stats(upi_id: str, db: Session = Depends(get_db)):
    """Get fraud statistics for a UPI ID"""
    
    total_reports = db.query(FraudReport).filter(
        FraudReport.reported_upi == upi_id
    ).count()
    
    confirmed_reports = db.query(FraudReport).filter(
        FraudReport.reported_upi == upi_id,
        FraudReport.status == ReportStatus.confirmed
    ).count()
    
    pending_reports = db.query(FraudReport).filter(
        FraudReport.reported_upi == upi_id,
        FraudReport.status == ReportStatus.pending
    ).count()
    
    return {
        "upi_id": upi_id,
        "total_reports": total_reports,
        "confirmed_reports": confirmed_reports,
        "pending_reports": pending_reports,
        "risk_level": "high" if confirmed_reports > 0 else "medium" if pending_reports > 0 else "low"
    }