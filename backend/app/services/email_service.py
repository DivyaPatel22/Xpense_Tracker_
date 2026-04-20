"""Email sending utilities."""
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import get_settings

settings = get_settings()


def send_password_reset_email(email: str, reset_link: str) -> bool:
    """Send password reset email."""
    try:
        if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
            print("SMTP credentials not configured. Email sending disabled.")
            return True
        subject = "Xpense Tracker - Password Reset Request"
        html = f"""<html><body style="font-family:Arial,sans-serif">
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password (valid for 1 hour):</p>
        <p><a href="{reset_link}" style="background:#4CAF50;color:white;padding:10px 20px;text-decoration:none;border-radius:4px">Reset Password</a></p>
        <p>Or copy this link: {reset_link}</p>
        <p>If you didn't request this, please ignore this email.</p>
        </body></html>"""
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.SMTP_FROM_EMAIL
        msg["To"] = email
        msg.attach(MIMEText(html, "html"))
        with smtplib.SMTP(settings.SMTP_SERVER, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_FROM_EMAIL, email, msg.as_string())
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False


def send_welcome_email(email: str, name: str) -> bool:
    """Send welcome email to new user."""
    try:
        if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
            print("SMTP credentials not configured. Email sending disabled.")
            return True
        html = f"""<html><body style="font-family:Arial,sans-serif">
        <h2>Welcome to Xpense Tracker, {name}!</h2>
        <p>Thank you for joining. Track expenses, set budgets, and analyze spending patterns.</p>
        </body></html>"""
        msg = MIMEMultipart("alternative")
        msg["Subject"] = "Welcome to Xpense Tracker!"
        msg["From"] = settings.SMTP_FROM_EMAIL
        msg["To"] = email
        msg.attach(MIMEText(html, "html"))
        with smtplib.SMTP(settings.SMTP_SERVER, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_FROM_EMAIL, email, msg.as_string())
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False
