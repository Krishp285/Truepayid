"""
Location service for city-level tracking and verification
Privacy-first design - only stores city-level data
"""
from typing import Optional, Tuple
from sqlalchemy.orm import Session
from ..models.user import User, TrustedLocation
from datetime import datetime


class LocationService:
    """Service for location-based fraud detection"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def add_trusted_location(
        self,
        user_id: int,
        city: str,
        state: Optional[str] = None,
        country: str = "India",
        is_primary: bool = False
    ) -> TrustedLocation:
        """Add a trusted location for a user"""
        
        # If setting as primary, unset other primaries
        if is_primary:
            self.db.query(TrustedLocation).filter(
                TrustedLocation.user_id == user_id,
                TrustedLocation.is_primary == True
            ).update({"is_primary": False})
        
        location = TrustedLocation(
            user_id=user_id,
            city=city,
            state=state,
            country=country,
            is_primary=is_primary
        )
        
        self.db.add(location)
        self.db.commit()
        
        return location
    
    def is_trusted_location(self, user_id: int, city: str) -> bool:
        """Check if a city is in user's trusted locations"""
        location = self.db.query(TrustedLocation).filter(
            TrustedLocation.user_id == user_id,
            TrustedLocation.city == city
        ).first()
        
        if location:
            # Update last used timestamp
            location.last_used = datetime.utcnow()
            self.db.commit()
            return True
        
        return False
    
    def get_user_locations(self, user_id: int):
        """Get all trusted locations for a user"""
        return self.db.query(TrustedLocation).filter(
            TrustedLocation.user_id == user_id
        ).all()
    
    def calculate_location_risk(
        self,
        sender_id: int,
        receiver_id: int,
        sender_city: Optional[str],
        receiver_city: Optional[str]
    ) -> Tuple[float, bool]:
        """
        Calculate risk based on location
        Returns (risk_score, location_match)
        """
        risk = 0.0
        location_match = True
        
        # Check sender location
        if sender_city:
            if not self.is_trusted_location(sender_id, sender_city):
                risk += 30.0
        
        # Check receiver location
        if receiver_city:
            if not self.is_trusted_location(receiver_id, receiver_city):
                risk += 20.0
        
        # Check location mismatch
        if sender_city and receiver_city:
            if sender_city != receiver_city:
                location_match = False
                risk += 15.0
        
        return min(risk, 100.0), location_match