"""
User management routes: profile, preferences, locations
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.user import User, UserPreference, TrustedLocation
from ..services.location_service import LocationService
from pydantic import BaseModel

router = APIRouter(prefix="/api/users", tags=["Users"])


class UpdatePreferencesRequest(BaseModel):
    theme: str = None
    email_notifications: bool = None
    sms_notifications: bool = None
    safe_mode: bool = None
    location_tracking: bool = None
    transaction_limit: float = None
    require_token_above: float = None


class AddLocationRequest(BaseModel):
    city: str
    state: str = None
    country: str = "India"
    is_primary: bool = False


@router.get("/{user_id}/profile")
async def get_profile(user_id: int, db: Session = Depends(get_db)):
    """Get user profile"""
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "id": user.id,
        "upi_id": user.upi_id,
        "email": user.email,
        "phone": user.phone,
        "full_name": user.full_name,
        "trust_score": float(user.trust_score),
        "is_verified": user.is_verified,
        "guardian_mode": user.guardian_mode,
        "elderly_mode": user.elderly_mode,
        "account_created_at": user.account_created_at.isoformat()
    }


@router.get("/{user_id}/preferences")
async def get_preferences(user_id: int, db: Session = Depends(get_db)):
    """Get user preferences"""
    prefs = db.query(UserPreference).filter(
        UserPreference.user_id == user_id
    ).first()
    
    if not prefs:
        raise HTTPException(status_code=404, detail="Preferences not found")
    
    return {
        "theme": prefs.theme.value,
        "email_notifications": prefs.email_notifications,
        "sms_notifications": prefs.sms_notifications,
        "safe_mode": prefs.safe_mode,
        "location_tracking": prefs.location_tracking,
        "transaction_limit": float(prefs.transaction_limit),
        "require_token_above": float(prefs.require_token_above)
    }


@router.put("/{user_id}/preferences")
async def update_preferences(
    user_id: int,
    data: UpdatePreferencesRequest,
    db: Session = Depends(get_db)
):
    """Update user preferences"""
    prefs = db.query(UserPreference).filter(
        UserPreference.user_id == user_id
    ).first()
    
    if not prefs:
        raise HTTPException(status_code=404, detail="Preferences not found")
    
    # Update only provided fields
    update_data = data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(prefs, key, value)
    
    db.commit()
    
    return {"message": "Preferences updated successfully"}


@router.get("/{user_id}/locations")
async def get_locations(user_id: int, db: Session = Depends(get_db)):
    """Get user's trusted locations"""
    location_service = LocationService(db)
    locations = location_service.get_user_locations(user_id)
    
    return {
        "locations": [
            {
                "id": loc.id,
                "city": loc.city,
                "state": loc.state,
                "country": loc.country,
                "is_primary": loc.is_primary,
                "added_at": loc.added_at.isoformat(),
                "last_used": loc.last_used.isoformat() if loc.last_used else None
            }
            for loc in locations
        ]
    }


@router.post("/{user_id}/locations")
async def add_location(
    user_id: int,
    data: AddLocationRequest,
    db: Session = Depends(get_db)
):
    """Add a trusted location"""
    location_service = LocationService(db)
    location = location_service.add_trusted_location(
        user_id=user_id,
        city=data.city,
        state=data.state,
        country=data.country,
        is_primary=data.is_primary
    )
    
    return {
        "message": "Location added successfully",
        "location_id": location.id
    }


@router.delete("/locations/{location_id}")
async def delete_location(location_id: int, db: Session = Depends(get_db)):
    """Delete a trusted location"""
    location = db.query(TrustedLocation).filter(
        TrustedLocation.id == location_id
    ).first()
    
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    db.delete(location)
    db.commit()
    
    return {"message": "Location deleted successfully"}