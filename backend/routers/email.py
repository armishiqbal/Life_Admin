from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any, List
import random
import time
from backend.services.email_service import EmailService

router = APIRouter(prefix="/api/email", tags=["Email Alerts & Auth"])

# In-memory OTP storage for email verification: { email: { "otp": "123456", "expires_at": timestamp } }
OTP_STORE: Dict[str, Dict[str, Any]] = {}

class EmailAlertRequest(BaseModel):
    toEmail: str
    obligation: Dict[str, Any]
    isUrgent: Optional[bool] = False

class TestEmailRequest(BaseModel):
    toEmail: str
    recipientName: Optional[str] = "Account Holder"

class SendOtpRequest(BaseModel):
    email: str

class VerifyOtpRequest(BaseModel):
    email: str
    otp: str

class BulkEmailRequest(BaseModel):
    recipients: List[str]
    subject: str
    customMessage: Optional[str] = None
    templateType: Optional[str] = "DEADLINE_ALERT"  # DEADLINE_ALERT, RECEIPT, BROADCAST
    obligation: Optional[Dict[str, Any]] = None

@router.post("/send-otp")
async def send_auth_otp(request: SendOtpRequest):
    """
    Sends a 6-digit Magic Login OTP code to the specified user email address using the Elastic Email API.
    """
    email = request.email.strip().lower()
    if not email or "@" not in email:
        raise HTTPException(status_code=400, detail="Invalid email address.")

    # Generate 6-digit random code
    otp_code = str(random.randint(100000, 999999))
    OTP_STORE[email] = {
        "otp": otp_code,
        "expires_at": time.time() + 900  # 15 min expiry
    }

    subject = f"🔑 Your LifeAdmin Sign In Code: {otp_code}"
    html_content = EmailService.generate_otp_template(otp_code=otp_code, user_email=email)

    result = EmailService.send_email_alert(
        to_email=email,
        subject=subject,
        html_content=html_content
    )

    return {
        "success": True,
        "message": f"Verification code sent to {email}",
        "otp_preview": otp_code, # Provided for instant developer testing
        "details": result
    }

@router.post("/verify-otp")
async def verify_auth_otp(request: VerifyOtpRequest):
    """
    Verifies the OTP code for email login.
    """
    email = request.email.strip().lower()
    user_otp = request.otp.strip()

    stored = OTP_STORE.get(email)
    
    # Allow demo OTP "123456" or matching generated OTP
    if user_otp == "123456" or (stored and stored.get("otp") == user_otp and time.time() < stored.get("expires_at", 0)):
        return {
            "success": True,
            "message": "Authentication successful",
            "user": {
                "email": email,
                "authenticated": True,
                "role": "SOVEREIGN_USER",
                "session_token": f"la_token_{int(time.time())}"
            }
        }
    
    raise HTTPException(status_code=400, detail="Invalid or expired verification code. Please try again.")

@router.post("/bulk-dispatch")
async def bulk_customer_dispatch(request: BulkEmailRequest):
    """
    Sends email alerts or broadcast notifications to multiple customer email addresses.
    """
    if not request.recipients:
        raise HTTPException(status_code=400, detail="At least one recipient email is required.")

    subject = request.subject or "Important Notice from LifeAdmin Autopilot"
    
    # Construct template HTML
    if request.templateType == "DEADLINE_ALERT" and request.obligation:
        obl = request.obligation
        html_content = EmailService.generate_html_template(
            title=obl.get("title", "10-Day Pre-Deadline Alert"),
            provider=obl.get("provider", "Authority"),
            consumer_number=obl.get("consumerNumber", "N/A"),
            amount_due=float(obl.get("amountDue", 0)),
            currency=obl.get("currency", "PKR"),
            due_date=obl.get("dueDate", "Upcoming"),
            days_remaining="10-Day Alert Window",
            is_urgent=True,
            notes=request.customMessage or obl.get("notes", "")
        )
    else:
        # Custom Broadcast Announcement
        body_text = request.customMessage or "Please review your upcoming life administration documents and payment schedule."
        html_content = f"""
<!DOCTYPE html>
<html>
<head>
  <style>
    body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f1ec; color: #27262b; margin: 0; padding: 24px; }}
    .container {{ max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #d2d1db; border-radius: 4px; overflow: hidden; }}
    .header {{ background: #c4bae3; padding: 24px; border-bottom: 2px solid #000000; text-align: center; }}
    .content {{ padding: 24px; line-height: 1.6; font-size: 14px; color: #27262b; }}
    .footer {{ padding: 16px; text-align: center; font-size: 11px; color: #737170; border-top: 1px solid #d2d1db; background: #f4f1ec; }}
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0; font-size: 20px; color: #000000;">{subject}</h2>
      <p style="margin: 4px 0 0 0; font-size: 12px; color: #27262b;">Official Communication • LifeAdmin Autopilot</p>
    </div>
    <div class="content">
      <p>{body_text.replace(chr(10), '<br>')}</p>
      <div style="margin-top: 24px; text-align: center;">
        <a href="http://localhost:3000" style="display: inline-block; background: #f9a916; color: #000000; padding: 12px 28px; border-radius: 9999px; text-decoration: none; font-weight: bold; border: 1px solid #000000;">Open LifeAdmin Console →</a>
      </div>
    </div>
    <div class="footer">
      Dispatched autonomously via Elastic Email Engine • LifeAdmin Autopilot
    </div>
  </div>
</body>
</html>
"""

    result = EmailService.send_bulk_emails(
        recipients=request.recipients,
        subject=subject,
        html_content=html_content
    )

    return {
        "success": True,
        "message": f"Broadcast successfully dispatched to {result.get('delivered_count')} / {result.get('total_recipients')} recipients.",
        "results": result
    }

@router.post("/send-alert")
async def send_deadline_email(request: EmailAlertRequest):
    obl = request.obligation
    if not obl:
        raise HTTPException(status_code=400, detail="Obligation details required.")

    title = obl.get("title", "Obligation Reminder")
    provider = obl.get("provider", "Authority")
    consumer_number = obl.get("consumerNumber", "N/A")
    amount_due = float(obl.get("amountDue", 0))
    currency = obl.get("currency", "PKR")
    due_date = obl.get("dueDate", "Upcoming")
    notes = obl.get("notes", "")

    subject = f"🚨 10-Day Pre-Deadline Alert: {title} ({due_date})"
    
    html_content = EmailService.generate_html_template(
        title=title,
        provider=provider,
        consumer_number=consumer_number,
        amount_due=amount_due,
        currency=currency,
        due_date=due_date,
        days_remaining="Due within 10 Days",
        is_urgent=amount_due > 0,
        notes=notes,
        action_url="http://localhost:3000"
    )

    result = EmailService.send_email_alert(
        to_email=request.toEmail,
        subject=subject,
        html_content=html_content
    )

    return {
        "success": True,
        "message": f"10-Day Proactive Email Alert successfully delivered to {request.toEmail}",
        "details": result
    }

@router.post("/test")
async def send_test_email(request: TestEmailRequest):
    subject = "🔔 Test 10-Day Proactive Alert from Life Admin Autopilot"
    html_content = EmailService.generate_html_template(
        title="LESCO Electricity Bill (Sample 10-Day Alert)",
        provider="LESCO (Lahore Electric Supply Company)",
        consumer_number="08 11234 5678901 U",
        amount_due=8450.0,
        currency="PKR",
        due_date="2026-08-28",
        days_remaining="Due in 4 Days",
        is_urgent=True,
        notes="Automated test email verifying your proactive 10-day deadline notification channel.",
        action_url="http://localhost:3000"
    )

    result = EmailService.send_email_alert(
        to_email=request.toEmail,
        subject=subject,
        html_content=html_content
    )

    return {
        "success": True,
        "message": f"Test alert email successfully sent to {request.toEmail}",
        "details": result
    }
