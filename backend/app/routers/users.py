import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import AuthUser, get_current_user, require_admin
from app.database import get_db
from app.models.user import UserProfile, UserStatus
from app.schemas.user import AdminUserUpdate, UserProfileResponse, UserProfileUpdate

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=UserProfileResponse)
def get_my_profile(
    db: Session = Depends(get_db),
    user: AuthUser = Depends(get_current_user),
):
    profile = db.get(UserProfile, user.id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.patch("/me", response_model=UserProfileResponse)
def update_my_profile(
    payload: UserProfileUpdate,
    db: Session = Depends(get_db),
    user: AuthUser = Depends(get_current_user),
):
    profile = db.get(UserProfile, user.id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, key, value)

    profile.updated_at = datetime.now(timezone.utc)
    profile.updated_by = user.id
    db.commit()
    db.refresh(profile)
    return profile


@router.post("/me/verify", response_model=UserProfileResponse)
def verify_my_profile(
    db: Session = Depends(get_db),
    user: AuthUser = Depends(get_current_user),
):
    profile = db.get(UserProfile, user.id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    profile.status = UserStatus.verified
    profile.updated_at = datetime.now(timezone.utc)
    profile.updated_by = user.id
    db.commit()
    db.refresh(profile)
    return profile


@router.get("", response_model=list[UserProfileResponse])
def list_users(
    db: Session = Depends(get_db),
    _: AuthUser = Depends(require_admin),
):
    return db.query(UserProfile).order_by(UserProfile.created_at.desc()).all()


@router.get("/{user_id}", response_model=UserProfileResponse)
def get_user(
    user_id: uuid.UUID,
    db: Session = Depends(get_db),
    _: AuthUser = Depends(require_admin),
):
    profile = db.get(UserProfile, user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    return profile


@router.patch("/{user_id}", response_model=UserProfileResponse)
def admin_update_user(
    user_id: uuid.UUID,
    payload: AdminUserUpdate,
    db: Session = Depends(get_db),
    admin: AuthUser = Depends(require_admin),
):
    profile = db.get(UserProfile, user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, key, value)

    profile.updated_at = datetime.now(timezone.utc)
    profile.updated_by = admin.id
    db.commit()
    db.refresh(profile)
    return profile
