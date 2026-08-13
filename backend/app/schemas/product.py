import uuid
from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models.product import ProductCountry
from app.models.user import UserRole, UserStatus


class VariantBase(BaseModel):
    sku: str
    color: str | None = None
    size: str | None = None
    price: Decimal
    stock: int = 0


class VariantCreate(VariantBase):
    pass


class VariantUpdate(BaseModel):
    sku: str | None = None
    color: str | None = None
    size: str | None = None
    price: Decimal | None = None
    stock: int | None = None


class VariantResponse(VariantBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    created_by: uuid.UUID | None = None
    updated_by: uuid.UUID | None = None

    model_config = {"from_attributes": True}


class ProductBase(BaseModel):
    name: str
    description: str | None = None
    images: list[str] = Field(default_factory=list, max_length=3)
    price: Decimal | None = None
    category: str | None = None
    related_product_ids: list[uuid.UUID] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)
    country: ProductCountry = ProductCountry.Global

    @field_validator("images")
    @classmethod
    def validate_images(cls, v: list[str]) -> list[str]:
        if len(v) > 3:
            raise ValueError("Maximum 3 images allowed")
        return v


class ProductCreate(ProductBase):
    variants: list[VariantCreate] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    images: list[str] | None = None
    price: Decimal | None = None
    category: str | None = None
    related_product_ids: list[uuid.UUID] | None = None
    tags: list[str] | None = None
    country: ProductCountry | None = None
    variants: list[VariantCreate] | None = None

    @field_validator("images")
    @classmethod
    def validate_images(cls, v: list[str] | None) -> list[str] | None:
        if v is not None and len(v) > 3:
            raise ValueError("Maximum 3 images allowed")
        return v


class ProductResponse(ProductBase):
    id: uuid.UUID
    variants: list[VariantResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime
    created_by: uuid.UUID | None = None
    updated_by: uuid.UUID | None = None

    model_config = {"from_attributes": True}


class ProductListFilters(BaseModel):
    category: str | None = None
    country: ProductCountry | None = None
    tag: str | None = None
    search: str | None = None
