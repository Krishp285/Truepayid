"""
Email service for sending transactional emails
Supports async sending with templates
"""
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from jinja2 import Template
from typing import Optional, Dict, Any
from datetime import datetime
from sqlalchemy.orm import Session
from ..config import settings
from ..models.fraud_report import EmailLog, EmailStatus
import asyncio


class EmailService:
    """Service for sending templated emails"""
    
    def __init__(self, db: Session):
        self.db = db
        self.smtp_host = settings.SMTP_HOST
        self.smtp_port = settings.SMTP_PORT
        self.smtp_user = settings.SMTP_USER
        self.smtp_password = settings.SMTP_PASSWORD
        self.from_email = settings.SMTP_FROM_EMAIL
        self.from_name = settings.SMTP_FROM_NAME
    
    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        email_type: str = "general",
        user_id: Optional[int] = None
    ) -> bool:
        """
        Send an email asynchronously
        
        Args:
            to_email: Recipient email
            subject: Email subject
            html_content: HTML body
            text_content: Plain text body (optional)
            email_type: Type of email for logging
            user_id: User ID for logging
        
        Returns:
            True if sent successfully
        """
        # Create email log entry
        email_log = EmailLog(
            user_id=user_id,
            recipient_email=to_email,
            email_type=email_type,
            subject=subject,
            status=EmailStatus.queued
        )
        self.db.add(email_log)
        self.db.commit()
        
        try:
            # Create message
            message = MIMEMultipart("alternative")
            message["From"] = f"{self.from_name} <{self.from_email}>"
            message["To"] = to_email
            message["Subject"] = subject
            
            # Add text and HTML parts
            if text_content:
                text_part = MIMEText(text_content, "plain")
                message.attach(text_part)
            
            html_part = MIMEText(html_content, "html")
            message.attach(html_part)
            
            # Send email
            await aiosmtplib.send(
                message,
                hostname=self.smtp_host,
                port=self.smtp_port,
                username=self.smtp_user,
                password=self.smtp_password,
                start_tls=True
            )
            
            # Update log
            email_log.status = EmailStatus.sent
            email_log.sent_at = datetime.utcnow()
            self.db.commit()
            
            return True
            
        except Exception as e:
            # Update log with error
            email_log.status = EmailStatus.failed
            email_log.error_message = str(e)
            self.db.commit()
            return False
    
    def send_signup_verification(self, to_email: str, name: str, otp: str, user_id: int):
        """Send signup verification email with OTP"""
        subject = "Welcome to TruePayID - Verify Your Email"
        
        html_content = self._render_template("signup_verification", {
            "name": name,
            "otp": otp,
            "app_name": settings.APP_NAME
        })
        
        # Run async send in event loop
        asyncio.create_task(self.send_email(
            to_email, subject, html_content, email_type="signup_verification", user_id=user_id
        ))
    

    def send_login_alert(self, to_email: str, name: str, ip_address: str, user_id: int):
        """Send login alert email"""
        subject = "New Login to Your TruePayID Account"
        
        html_content = self._render_template("login_alert", {
            "name": name,
            "ip_address": ip_address,
            "timestamp": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
            "app_name": settings.APP_NAME
        })
        
        asyncio.create_task(self.send_email(
            to_email, subject, html_content, email_type="login_alert", user_id=user_id
        ))
    
    def send_transaction_initiated(
        self,
        to_email: str,
        name: str,
        amount: float,
        receiver_upi: str,
        transaction_id: str,
        user_id: int
    ):
        """Send transaction initiated email"""
        subject = f"Transaction Initiated - ₹{amount}"
        
        html_content = self._render_template("transaction_initiated", {
            "name": name,
            "amount": amount,
            "receiver_upi": receiver_upi,
            "transaction_id": transaction_id,
            "app_name": settings.APP_NAME
        })
        
        asyncio.create_task(self.send_email(
            to_email, subject, html_content, email_type="transaction_initiated", user_id=user_id
        ))
    
    def send_high_risk_warning(
        self,
        to_email: str,
        name: str,
        amount: float,
        receiver_upi: str,
        risk_score: float,
        user_id: int
    ):
        """Send high-risk transaction warning"""
        subject = "⚠️ High-Risk Transaction Alert"
        
        html_content = self._render_template("high_risk_warning", {
            "name": name,
            "amount": amount,
            "receiver_upi": receiver_upi,
            "risk_score": risk_score,
            "app_name": settings.APP_NAME
        })
        
        asyncio.create_task(self.send_email(
            to_email, subject, html_content, email_type="high_risk_warning", user_id=user_id
        ))
    
    def send_token_countdown(
        self,
        to_email: str,
        name: str,
        amount: float,
        countdown_minutes: int,
        token: str,
        user_id: int
    ):
        """Send token countdown notification"""
        subject = f"Token Generated - ₹{amount} Transaction"
        
        html_content = self._render_template("token_countdown", {
            "name": name,
            "amount": amount,
            "countdown_minutes": countdown_minutes,
            "token": token,
            "app_name": settings.APP_NAME
        })
        
        asyncio.create_task(self.send_email(
            to_email, subject, html_content, email_type="token_countdown", user_id=user_id
        ))
    
    def send_transaction_denied(
        self,
        to_email: str,
        name: str,
        amount: float,
        transaction_id: str,
        user_id: int
    ):
        """Send transaction denied notification"""
        subject = f"Transaction Cancelled - ₹{amount}"
        
        html_content = self._render_template("transaction_denied", {
            "name": name,
            "amount": amount,
            "transaction_id": transaction_id,
            "app_name": settings.APP_NAME
        })
        
        asyncio.create_task(self.send_email(
            to_email, subject, html_content, email_type="transaction_denied", user_id=user_id
        ))
    
    def send_transaction_completed(
        self,
        to_email: str,
        name: str,
        amount: float,
        receiver_upi: str,
        transaction_id: str,
        user_id: int
    ):
        """Send transaction completed notification"""
        subject = f"✓ Transaction Completed - ₹{amount}"
        
        html_content = self._render_template("transaction_completed", {
            "name": name,
            "amount": amount,
            "receiver_upi": receiver_upi,
            "transaction_id": transaction_id,
            "app_name": settings.APP_NAME
        })
        
        asyncio.create_task(self.send_email(
            to_email, subject, html_content, email_type="transaction_completed", user_id=user_id
        ))
    
    def _render_template(self, template_name: str, context: Dict[str, Any]) -> str:
        """Render email template with context"""
        templates = {
            "signup_verification": """
                <html>
                <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                    <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
                        <h1 style="color: #4F46E5;">Welcome to {{ app_name }}!</h1>
                        <p>Hi {{ name }},</p>
                        <p>Thank you for signing up. Please verify your email using the OTP below:</p>
                        <div style="background: #EEF2FF; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; border-radius: 5px; margin: 20px 0;">
                            {{ otp }}
                        </div>
                        <p>This OTP will expire in 10 minutes.</p>
                        <p>Best regards,<br>The {{ app_name }} Team</p>
                    </div>
                </body>
                </html>
            """,
            "login_alert": """
                <html>
                <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                    <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
                        <h2 style="color: #4F46E5;">New Login Detected</h2>
                        <p>Hi {{ name }},</p>
                        <p>We detected a new login to your account:</p>
                        <ul>
                            <li><strong>Time:</strong> {{ timestamp }}</li>
                            <li><strong>IP Address:</strong> {{ ip_address }}</li>
                        </ul>
                        <p>If this wasn't you, please secure your account immediately.</p>
                    </div>
                </body>
                </html>
            """,
            "transaction_initiated": """
                <html>
                <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                    <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
                        <h2 style="color: #4F46E5;">Transaction Initiated</h2>
                        <p>Hi {{ name }},</p>
                        <p>You have initiated a transaction:</p>
                        <div style="background: #F3F4F6; padding: 15px; border-radius: 5px; margin: 15px 0;">
                            <p><strong>Amount:</strong> ₹{{ amount }}</p>
                            <p><strong>To:</strong> {{ receiver_upi }}</p>
                            <p><strong>Transaction ID:</strong> {{ transaction_id }}</p>
                        </div>
                    </div>
                </body>
                </html>
            """,
            "high_risk_warning": """
                <html>
                <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                    <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; border-left: 4px solid #EF4444;">
                        <h2 style="color: #EF4444;">⚠️ High-Risk Transaction Alert</h2>
                        <p>Hi {{ name }},</p>
                        <p>We've detected a high-risk transaction:</p>
                        <div style="background: #FEE2E2; padding: 15px; border-radius: 5px; margin: 15px 0;">
                            <p><strong>Amount:</strong> ₹{{ amount }}</p>
                            <p><strong>To:</strong> {{ receiver_upi }}</p>
                            <p><strong>Risk Score:</strong> {{ risk_score }}/100</p>
                        </div>
                        <p><strong>Please verify this transaction carefully before proceeding.</strong></p>
                    </div>
                </body>
                </html>
            """,
            "token_countdown": """
                <html>
                <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                    <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
                        <h2 style="color: #F59E0B;">Token Generated</h2>
                        <p>Hi {{ name }},</p>
                        <p>A transaction token has been generated for ₹{{ amount }}.</p>
                        <p>You have <strong>{{ countdown_minutes }} minutes</strong> to cancel this transaction if needed.</p>
                        <div style="background: #FEF3C7; padding: 15px; border-radius: 5px; margin: 15px 0;">
                            <p><strong>Token:</strong> {{ token }}</p>
                        </div>
                    </div>
                </body>
                </html>
            """,
            "transaction_denied": """
                <html>
                <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                    <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
                        <h2 style="color: #EF4444;">Transaction Cancelled</h2>
                        <p>Hi {{ name }},</p>
                        <p>Your transaction of ₹{{ amount }} has been cancelled.</p>
                        <p><strong>Transaction ID:</strong> {{ transaction_id }}</p>
                        <p>No money has been transferred.</p>
                    </div>
                </body>
                </html>
            """,
            "transaction_completed": """
                <html>
                <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                    <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
                        <h2 style="color: #10B981;">✓ Transaction Completed</h2>
                        <p>Hi {{ name }},</p>
                        <p>Your transaction has been completed successfully!</p>
                        <div style="background: #D1FAE5; padding: 15px; border-radius: 5px; margin: 15px 0;">
                            <p><strong>Amount:</strong> ₹{{ amount }}</p>
                            <p><strong>To:</strong> {{ receiver_upi }}</p>
                            <p><strong>Transaction ID:</strong> {{ transaction_id }}</p>
                        </div>
                    </div>
                </body>
                </html>
            """
        }
        
        template = Template(templates.get(template_name, ""))
        return template.render(**context)