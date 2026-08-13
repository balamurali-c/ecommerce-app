import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.auth import AuthUser, get_current_user, require_admin
from app.database import get_db
from app.models.product import Product, ProductCountry, ProductVariant
from app.schemas.product import (
    ProductCreate,
    ProductListFilters,
    ProductResponse,
    ProductUpdate,
)

router = APIRouter(prefix="/api/products", tags=["products"])


def _apply_filters(query, filters: ProductListFilters):
    if filters.category:
        query = query.filter(Product.category == filters.category)
    if filters.country:
        query = query.filter(Product.country == filters.country)
    if filters.tag:
        query = query.filter(Product.tags.any(filters.tag))
    if filters.search:
        term = f"%{filters.search}%"
        query = query.filter(
            or_(Product.name.ilike(term), Product.description.ilike(term))
        )
    return query


@router.get("", response_model=list[ProductResponse])
def list_products(
    category: str | None = None,
    country: ProductCountry | None = None,
    tag: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
):
    filters = ProductListFilters(
        category=category, country=country, tag=tag, search=search
    )
    query = db.query(Product).options(joinedload(Product.variants))
    query = _apply_filters(query, filters)
    return query.order_by(Product.created_at.desc()).all()


@router.get("/facets")
def product_facets(db: Session = Depends(get_db)):
    products = db.query(Product).all()
    categories = sorted({p.category for p in products if p.category})
    tags = sorted({tag for p in products for tag in p.tags})
    countries = [c.value for c in ProductCountry]
    return {"categories": categories, "tags": tags, "countries": countries}


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: uuid.UUID, db: Session = Depends(get_db)):
    product = (
        db.query(Product)
        .options(joinedload(Product.variants))
        .filter(Product.id == product_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    user: AuthUser = Depends(require_admin),
):
    now = datetime.now(timezone.utc)
    product = Product(
        **payload.model_dump(exclude={"variants"}),
        created_at=now,
        updated_at=now,
        created_by=user.id,
        updated_by=user.id,
    )
    for variant_data in payload.variants:
        product.variants.append(
            ProductVariant(
                **variant_data.model_dump(),
                created_at=now,
                updated_at=now,
                created_by=user.id,
                updated_by=user.id,
            )
        )
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: uuid.UUID,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    user: AuthUser = Depends(require_admin),
):
    product = (
        db.query(Product)
        .options(joinedload(Product.variants))
        .filter(Product.id == product_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    now = datetime.now(timezone.utc)
    update_data = payload.model_dump(exclude_unset=True, exclude={"variants"})
    for key, value in update_data.items():
        setattr(product, key, value)

    if payload.variants is not None:
        product.variants.clear()
        for variant_data in payload.variants:
            product.variants.append(
                ProductVariant(
                    **variant_data.model_dump(),
                    created_at=now,
                    updated_at=now,
                    created_by=user.id,
                    updated_by=user.id,
                )
            )

    product.updated_at = now
    product.updated_by = user.id
    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: AuthUser = Depends(require_admin),
):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
