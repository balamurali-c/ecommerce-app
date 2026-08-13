import uuid
from datetime import date, datetime

from pydantic import BaseModel, EmailStr

from app.models.user import UserRole, UserStatus


class UserProfileBase(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    address_line1: str | None = None
    address_line2: str | None = None
    city: str | None = None
    state: str | None = None
    country: str | None = None
    zip: str | None = None
    phone: str | None = None
    phone_isd: str | None = None
    whatsapp_linked: bool = False
    date_of_birth: date | None = None
    instagram_id: str | None = None
    facebook_id: str | None = None


class UserProfileUpdate(UserProfileBase):
    pass


class UserProfileResponse(UserProfileBase):
    id: uuid.UUID
    email: EmailStr
    status: UserStatus
    role: UserRole
    created_at: datetime
    updated_at: datetime
    created_by: uuid.UUID | None = None
    updated_by: uuid.UUID | None = None

    model_config = {"from_attributes": True}


class AdminUserUpdate(BaseModel):
    status: UserStatus | None = None
    role: UserRole | None = None
    first_name: str | None = None
    last_name: str | None = None
