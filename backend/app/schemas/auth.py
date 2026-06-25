from pydantic import BaseModel, Field

class RegisterRequest(BaseModel):
    phone: str = Field(..., description="User's phone number")
    display_name: str
    password: str
    avatar_url: str | None = None

class VerifyOtpRequest(BaseModel):
    phone: str
    code: str

class LoginRequest(BaseModel):
    phone: str
    password: str

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    is_verified: bool

class UserPublic(BaseModel):
    id: str
    phone: str
    display_name: str
    avatar_url: str | None
    is_online: bool
    
    class Config:
        from_attributes = True