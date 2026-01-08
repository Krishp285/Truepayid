"""
Security utilities for password hashing, JWT tokens, and encryption
"""
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from ..config import settings
import secrets
import random

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def _truncate_password(password: str) -> str:
    """
    Truncate password to 72 bytes (bcrypt's limit)
    This prevents ValueError when passwords exceed bcrypt's byte limit
    """
    password_bytes = password.encode('utf-8')
    if len(password_bytes) > 72:
        return password_bytes[:72].decode('utf-8', errors='ignore')
    return password


def hash_password(password: str) -> str:
    """Hash a password using bcrypt (truncates to 72 bytes if needed)"""
    truncated_password = _truncate_password(password)
    return pwd_context.hash(truncated_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash (truncates to 72 bytes if needed)"""
    truncated_password = _truncate_password(plain_password)
    return pwd_context.verify(truncated_password, hashed_password)


def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """
    Create a JWT access token
    
    Args:
        data: Payload to encode in token
        expires_delta: Optional custom expiration time
    
    Returns:
        Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire, "type": "access"})
    
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def create_refresh_token(data: Dict[str, Any]) -> str:
    """
    Create a JWT refresh token with longer expiration
    
    Args:
        data: Payload to encode in token
    
    Returns:
        Encoded JWT refresh token
    """
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def decode_token(token: str) -> Optional[Dict[str, Any]]:
    """
    Decode and verify a JWT token
    
    Args:
        token: JWT token to decode
    
    Returns:
        Decoded payload or None if invalid
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None


def generate_otp(length: int = 6) -> str:
    """
    Generate a numeric OTP
    
    Args:
        length: Length of OTP (default 6)
    
    Returns:
        Numeric OTP string
    """
    return ''.join([str(random.randint(0, 9)) for _ in range(length)])


def generate_token(length: int = 32) -> str:
    """
    Generate a secure random token
    
    Args:
        length: Length of token in bytes
    
    Returns:
        Hex-encoded token
    """
    return secrets.token_hex(length)


def encrypt_data(data: str) -> str:
    """
    Simple encryption for audit logs (placeholder - implement proper encryption)
    In production, use Fernet or similar
    
    Args:
        data: Data to encrypt
    
    Returns:
        Encrypted data
    """
    # TODO: Implement proper encryption using cryptography.fernet
    # For now, just base64 encode
    import base64
    return base64.b64encode(data.encode()).decode()


def decrypt_data(encrypted_data: str) -> str:
    """
    Simple decryption for audit logs (placeholder)
    
    Args:
        encrypted_data: Data to decrypt
    
    Returns:
        Decrypted data
    """
    # TODO: Implement proper decryption
    import base64
    return base64.b64decode(encrypted_data.encode()).decode()