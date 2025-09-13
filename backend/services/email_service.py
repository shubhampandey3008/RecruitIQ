from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from typing import Optional
import os
from dotenv import load_dotenv
from schemas import CandidateResponse

load_dotenv()

class EmailService:
    def __init__(self):
        self.conf = ConnectionConfig(
            MAIL_USERNAME=os.getenv("EMAIL_USERNAME", ""),
            MAIL_PASSWORD=os.getenv("EMAIL_PASSWORD", ""),
            MAIL_FROM=os.getenv("EMAIL_FROM", ""),
            MAIL_PORT=int(os.getenv("EMAIL_PORT", 587)),
            MAIL_SERVER=os.getenv("EMAIL_SERVER", "smtp.gmail.com"),
            MAIL_STARTTLS=True,
            MAIL_SSL_TLS=False,
            USE_CREDENTIALS=True,
            VALIDATE_CERTS=True
        )
        self.fastmail = FastMail(self.conf)
    
    async def send_interview_invitation(self, candidate: CandidateResponse) -> bool:
        """Send interview invitation email to candidate"""
        try:
            subject = "Interview Invitation - Job Opportunity"
            
            body = f"""
            Dear {candidate.name},

            We are pleased to inform you that your application has been reviewed and we would like to invite you for an interview.

            Your Profile Summary:
            - Location: {candidate.location or 'Not specified'}
            - Work Availability: {', '.join(candidate.work_availability) if candidate.work_availability else 'Not specified'}
            - Years of Experience: {candidate.years_of_experience or 'Not calculated'}

            We will be in touch soon with more details about the interview process.

            Best regards,
            HR Team
            """
            
            message = MessageSchema(
                subject=subject,
                recipients=[candidate.email],
                body=body,
                subtype="plain"
            )
            
            await self.fastmail.send_message(message)
            return True
            
        except Exception as e:
            print(f"Error sending email to {candidate.email}: {e}")
            return False
