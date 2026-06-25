# In a real app, this would call Twilio or an SMS provider.
# Here we mock it to always return 123456 for the assignment.

def generate_otp(phone: str) -> str:
    return "123456"

def verify_otp(phone: str, code: str) -> bool:
    return code == "123456"