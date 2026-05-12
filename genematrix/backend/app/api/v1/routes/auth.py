from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from app.api.v1.middleware.deps import UserCreate, UserLogin, TokenResponse, get_current_user, TokenData
from app.api.v1.middleware.deps import create_access_token, create_refresh_token
from app.services.repositories import UserRepository


router = APIRouter()


@router.post("/register")
async def register(user: UserCreate):
    existing = UserRepository.get_by_email(user.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_data = UserRepository.create(email=user.email, name=user.name, password=user.password)

    return {
        "id": user_data["id"],
        "email": user_data["email"],
        "name": user_data["name"],
        "created_at": user_data["created_at"]
    }


@router.post("/login")
async def login(user: UserLogin):
    user_data = UserRepository.authenticate(user.email, user.password)
    if not user_data:
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user_data["id"], "email": user_data["email"]})
    refresh_token = create_refresh_token(data={"sub": user_data["id"], "email": user_data["email"]})

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user_data["id"],
            "email": user_data["email"],
            "name": user_data["name"],
            "created_at": user_data.get("created_at") or datetime.utcnow()
        }
    }


@router.post("/refresh")
async def refresh_token(current_user: TokenData = Depends(get_current_user)):
    return {"message": "Token refresh not implemented yet"}


@router.delete("/logout")
async def logout(current_user: TokenData = Depends(get_current_user)):
    return {"message": "Logout successful"}


@router.get("/me")
async def get_me(current_user: TokenData = Depends(get_current_user)):
    user = UserRepository.get_by_id(current_user.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "created_at": datetime.fromisoformat(user["created_at"]) if isinstance(user["created_at"], str) else user["created_at"]
    }