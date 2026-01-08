"""
AI-powered fraud risk scoring engine
Analyzes transaction patterns and predicts fraud risk
"""
from typing import Dict, Tuple, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from ..models.transaction import Transaction, RiskLevel
from ..models.user import User
from ..models.fraud_report import FraudReport
import math


class AIRiskEngine:
    """
    Fraud detection AI engine using rule-based and ML-inspired scoring
    """
    
    # Risk score thresholds
    LOW_RISK_THRESHOLD = 30.0
    MEDIUM_RISK_THRESHOLD = 60.0
    HIGH_RISK_THRESHOLD = 85.0
    
    # Feature weights
    WEIGHTS = {
        'amount_risk': 0.25,
        'velocity_risk': 0.20,
        'trust_score_risk': 0.20,
        'location_risk': 0.15,
        'time_risk': 0.10,
        'fraud_history_risk': 0.10
    }
    
    def __init__(self, db: Session):
        self.db = db
    
    def calculate_risk_score(
        self,
        sender_upi: str,
        receiver_upi: str,
        amount: float,
        sender_city: Optional[str] = None,
        receiver_city: Optional[str] = None,
        timestamp: Optional[datetime] = None
    ) -> Tuple[float, RiskLevel, str, float]:
        """
        Calculate comprehensive risk score for a transaction
        
        Returns:
            (risk_score, risk_level, prediction, confidence)
        """
        if timestamp is None:
            timestamp = datetime.utcnow()
        
        # Get sender and receiver info
        sender = self.db.query(User).filter(User.upi_id == sender_upi).first()
        receiver = self.db.query(User).filter(User.upi_id == receiver_upi).first()
        
        # Calculate individual risk components
        amount_risk = self._calculate_amount_risk(amount, sender)
        velocity_risk = self._calculate_velocity_risk(sender_upi, timestamp)
        trust_score_risk = self._calculate_trust_score_risk(sender, receiver)
        location_risk = self._calculate_location_risk(sender_city, receiver_city, sender, receiver)
        time_risk = self._calculate_time_risk(timestamp)
        fraud_history_risk = self._calculate_fraud_history_risk(receiver_upi)
        
        # Weighted risk score
        risk_score = (
            amount_risk * self.WEIGHTS['amount_risk'] +
            velocity_risk * self.WEIGHTS['velocity_risk'] +
            trust_score_risk * self.WEIGHTS['trust_score_risk'] +
            location_risk * self.WEIGHTS['location_risk'] +
            time_risk * self.WEIGHTS['time_risk'] +
            fraud_history_risk * self.WEIGHTS['fraud_history_risk']
        )
        
        # Determine risk level
        risk_level = self._determine_risk_level(risk_score)
        
        # AI prediction and confidence
        prediction, confidence = self._generate_prediction(risk_score, risk_level)
        
        return round(risk_score, 2), risk_level, prediction, round(confidence, 2)
    
    def _calculate_amount_risk(self, amount: float, sender: Optional[User]) -> float:
        """
        Risk based on transaction amount
        Higher amounts = higher risk
        """
        if sender and sender.preferences:
            limit = float(sender.preferences.transaction_limit)
            if amount > limit:
                return 100.0  # Exceeds personal limit
        
        # Risk increases exponentially with amount
        if amount < 500:
            return 10.0
        elif amount < 2000:
            return 20.0
        elif amount < 5000:
            return 35.0
        elif amount < 10000:
            return 50.0
        elif amount < 25000:
            return 70.0
        else:
            return 90.0
    
    def _calculate_velocity_risk(self, sender_upi: str, timestamp: datetime) -> float:
        """
        Risk based on transaction frequency (velocity)
        Too many transactions in short time = suspicious
        """
        # Look at transactions in last hour
        one_hour_ago = timestamp - timedelta(hours=1)
        recent_count = self.db.query(Transaction).filter(
            Transaction.sender_upi == sender_upi,
            Transaction.initiated_at >= one_hour_ago
        ).count()
        
        # Look at transactions in last 24 hours
        one_day_ago = timestamp - timedelta(days=1)
        daily_count = self.db.query(Transaction).filter(
            Transaction.sender_upi == sender_upi,
            Transaction.initiated_at >= one_day_ago
        ).count()
        
        # Calculate velocity risk
        if recent_count > 10:
            return 95.0  # Very high frequency
        elif recent_count > 5:
            return 75.0
        elif daily_count > 20:
            return 60.0
        elif daily_count > 10:
            return 40.0
        else:
            return 15.0
    
    def _calculate_trust_score_risk(self, sender: Optional[User], receiver: Optional[User]) -> float:
        """
        Risk based on sender and receiver trust scores
        Lower trust scores = higher risk
        """
        sender_score = float(sender.trust_score) if sender else 50.0
        receiver_score = float(receiver.trust_score) if receiver else 50.0
        
        # Average trust score
        avg_trust = (sender_score + receiver_score) / 2
        
        # Invert: high trust = low risk
        return 100.0 - avg_trust
    
    def _calculate_location_risk(
        self,
        sender_city: Optional[str],
        receiver_city: Optional[str],
        sender: Optional[User],
        receiver: Optional[User]
    ) -> float:
        """
        Risk based on location mismatch
        Unusual locations = higher risk
        """
        risk = 20.0  # Base risk
        
        # Check if sender is in trusted location
        if sender and sender_city:
            trusted = self.db.query(User).join(User.trusted_locations).filter(
                User.id == sender.id,
                User.trusted_locations.any(city=sender_city)
            ).first()
            
            if not trusted:
                risk += 30.0  # Not in trusted location
        
        # Check if receiver is in trusted location
        if receiver and receiver_city:
            trusted = self.db.query(User).join(User.trusted_locations).filter(
                User.id == receiver.id,
                User.trusted_locations.any(city=receiver_city)
            ).first()
            
            if not trusted:
                risk += 20.0
        
        # Location mismatch adds risk
        if sender_city and receiver_city and sender_city != receiver_city:
            risk += 15.0
        
        return min(risk, 100.0)
    
    def _calculate_time_risk(self, timestamp: datetime) -> float:
        """
        Risk based on time of transaction
        Late night transactions = slightly higher risk
        """
        hour = timestamp.hour
        
        # High risk hours: 12 AM - 5 AM
        if 0 <= hour < 5:
            return 40.0
        # Medium risk: 10 PM - 12 AM
        elif 22 <= hour < 24:
            return 25.0
        # Low risk: Normal hours
        else:
            return 10.0
    
    def _calculate_fraud_history_risk(self, receiver_upi: str) -> float:
        """
        Risk based on fraud reports against receiver
        Multiple reports = high risk
        """
        fraud_count = self.db.query(FraudReport).filter(
            FraudReport.reported_upi == receiver_upi,
            FraudReport.status.in_(['pending', 'investigating', 'confirmed'])
        ).count()
        
        if fraud_count >= 5:
            return 100.0  # Critical - multiple confirmed reports
        elif fraud_count >= 3:
            return 80.0
        elif fraud_count >= 1:
            return 50.0
        else:
            return 5.0
    
    def _determine_risk_level(self, risk_score: float) -> RiskLevel:
        """Map risk score to risk level"""
        if risk_score >= self.HIGH_RISK_THRESHOLD:
            return RiskLevel.critical
        elif risk_score >= self.MEDIUM_RISK_THRESHOLD:
            return RiskLevel.high
        elif risk_score >= self.LOW_RISK_THRESHOLD:
            return RiskLevel.medium
        else:
            return RiskLevel.low
    
    def _generate_prediction(self, risk_score: float, risk_level: RiskLevel) -> Tuple[str, float]:
        """
        Generate AI prediction label and confidence
        """
        if risk_level == RiskLevel.critical:
            prediction = "High fraud probability"
            confidence = min(95.0, 70.0 + (risk_score - 85.0))
        elif risk_level == RiskLevel.high:
            prediction = "Potential fraud"
            confidence = min(85.0, 60.0 + (risk_score - 60.0) / 2)
        elif risk_level == RiskLevel.medium:
            prediction = "Moderate risk"
            confidence = min(75.0, 50.0 + (risk_score - 30.0) / 3)
        else:
            prediction = "Safe transaction"
            confidence = min(90.0, 80.0 - risk_score / 2)
        
        return prediction, confidence