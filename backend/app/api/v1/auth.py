from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.auth import RegisterRequest, VerifyOtpRequest, LoginRequest, AuthResponse, UserPublic
from app.auth.security import hash_password, verify_password, create_access_token
from app.auth.otp import generate_otp, verify_otp
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=AuthResponse)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.phone == req.phone).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Phone number already registered")
    
    user = User(
        phone=req.phone,
        display_name=req.display_name,
        password_hash=hash_password(req.password),
        avatar_url=req.avatar_url,
        is_online=False
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    otp = generate_otp(req.phone)
    print(f"[DEV ONLY] OTP for {req.phone}: {otp}")
    
    token = create_access_token({"sub": user.id, "verified": False})
    return AuthResponse(access_token=token, is_verified=False)

@router.post("/verify-otp", response_model=AuthResponse)
def verify_otp_route(req: VerifyOtpRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.phone == req.phone).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if not verify_otp(req.phone, req.code):
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    token = create_access_token({"sub": user.id, "verified": True})
    return AuthResponse(access_token=token, is_verified=True)

@router.post("/login", response_model=AuthResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.phone == req.phone).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": user.id, "verified": True})
    return AuthResponse(access_token=token, is_verified=True)

@router.get("/me", response_model=UserPublic)
def get_current_logged_in_user(current_user: User = Depends(get_current_user)):
    return current_user