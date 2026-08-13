import uuid
from dataclasses import dataclass
from datetime import datetime, timezone

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.user import UserProfile, UserRole, UserStatus

security = HTTPBearer(auto_error=False)


@dataclass
class AuthUser:
    id: uuid.UUID
    email: str
    role: UserRole


def decode_token(token: str) -> dict:
    if settings.supabase_jwks_url:
        try:
            jwks_client = jwt.PyJWKClient(settings.supabase_jwks_url)
            signing_key = jwks_client.get_signing_key_from_jwt(token)
            decode_kwargs = {
                "algorithms": ["RS256"],
                "audience": "authenticated",
            }
            if settings.supabase_url:
                decode_kwargs["issuer"] = f"{settings.supabase_url}/auth/v1"
            return jwt.decode(token, signing_key.key, **decode_kwargs)
        except jwt.PyJWTError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            ) from exc

    if settings.supabase_jwt_secret:
        try:
            return jwt.decode(
                token,
                settings.supabase_jwt_secret,
                algorithms=["HS256"],
                audience="authenticated",
            )
        except jwt.PyJWTError as exc:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            ) from exc

    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Auth not configured",
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db),
) -> AuthUser:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )

    payload = decode_token(credentials.credentials)
    user_id = payload.get("sub")
    email = payload.get("email")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )

    profile = db.get(UserProfile, uuid.UUID(user_id))
    
    # Auto-create profile if it doesn't exist (handles users created via Supabase dashboard)
    if not profile:
        profile = UserProfile(
            id=uuid.UUID(user_id),
            email=email or "unknown@example.com",
            status=UserStatus.created,
            role=UserRole.customer,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
            created_by=uuid.UUID(user_id),
            updated_by=uuid.UUID(user_id),
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    
    if profile.status.value == "restricted":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account restricted",
        )

    return AuthUser(id=profile.id, email=email or profile.email, role=profile.role)


def get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: Session = Depends(get_db),
) -> AuthUser | None:
    if credentials is None:
        return None
    try:
        return get_current_user(credentials, db)
    except HTTPException:
        return None


def require_admin(user: AuthUser = Depends(get_current_user)) -> AuthUser:
    if user.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return user
