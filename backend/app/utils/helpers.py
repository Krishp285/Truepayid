"""
Helper utility functions
"""
from datetime import datetime
from typing import Optional


def format_currency(amount: float) -> str:
    """Format amount as Indian currency"""
    return f"₹{amount:,.2f}"


def calculate_days_ago(date: datetime) -> int:
    """Calculate days between date and now"""
    return (datetime.utcnow() - date).days


def sanitize_phone(phone: str) -> str:
    """Sanitize phone number"""
    return phone.strip().replace(' ', '').replace('-', '')


def sanitize_upi(upi_id: str) -> str:
    """Sanitize UPI ID"""
    return upi_id.strip().lower()


def is_valid_upi(upi_id: str) -> bool:
    """Validate UPI ID format"""
    if '@' not in upi_id:
        return False
    parts = upi_id.split('@')
    return len(parts) == 2 and len(parts[0]) > 0 and len(parts[1]) > 0


def mask_upi(upi_id: str) -> str:
    """Mask UPI ID for privacy"""
    if '@' not in upi_id:
        return upi_id
    
    username, domain = upi_id.split('@')
    if len(username) <= 3:
        return upi_id
    
    masked = username[:2] + '*' * (len(username) - 3) + username[-1]
    return f"{masked}@{domain}"


def mask_phone(phone: str) -> str:
    """Mask phone number for privacy"""
    if len(phone) < 4:
        return phone
    
    return phone[:2] + '*' * (len(phone) - 4) + phone[-2:]


def mask_email(email: str) -> str:
    """Mask email for privacy"""
    if '@' not in email:
        return email
    
    username, domain = email.split('@')
    if len(username) <= 2:
        return email
    
    masked = username[0] + '*' * (len(username) - 2) + username[-1]
    return f"{masked}@{domain}"


def calculate_transaction_velocity(transactions: list, hours: int = 1) -> int:
    """Calculate number of transactions in last N hours"""
    from datetime import timedelta
    
    cutoff = datetime.utcnow() - timedelta(hours=hours)
    recent = [tx for tx in transactions if tx.initiated_at >= cutoff]
    return len(recent)


def get_risk_color(risk_level: str) -> str:
    """Get color code for risk level"""
    colors = {
        'low': '#10B981',      # Green
        'medium': '#F59E0B',   # Yellow
        'high': '#F97316',     # Orange
        'critical': '#EF4444'  # Red
    }
    return colors.get(risk_level, '#6B7280')


def format_timestamp(dt: datetime, format_str: str = '%Y-%m-%d %H:%M:%S') -> str:
    """Format datetime to string"""
    return dt.strftime(format_str)


def is_business_hours() -> bool:
    """Check if current time is within business hours (9 AM - 9 PM)"""
    current_hour = datetime.utcnow().hour
    return 9 <= current_hour <= 21


def calculate_trust_score_adjustment(
    current_score: float,
    adjustment: float,
    min_score: float = 0.0,
    max_score: float = 100.0
) -> float:
    """Calculate adjusted trust score with bounds"""
    new_score = current_score + adjustment
    return max(min_score, min(max_score, new_score))


def generate_transaction_reference() -> str:
    """Generate a unique transaction reference number"""
    import random
    import string
    
    timestamp = datetime.utcnow().strftime('%Y%m%d%H%M%S')
    random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"TPI{timestamp}{random_part}"