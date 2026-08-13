import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.auth import AuthUser, get_current_user, require_admin
from app.database import get_db
from app.models.order import Order, OrderItem, OrderStatus
from app.schemas.order import OrderCreate, OrderResponse, OrderUpdate

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("/me", response_model=list[OrderResponse])
def list_my_orders(
    db: Session = Depends(get_db),
    user: AuthUser = Depends(get_current_user),
):
    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("", response_model=list[OrderResponse])
def list_all_orders(
    db: Session = Depends(get_db),
    _: AuthUser = Depends(require_admin),
):
    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: AuthUser = Depends(get_current_user),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if user.role.value != "admin" and order.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return order


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    user: AuthUser = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)
    order = Order(
        user_id=user.id,
        status=OrderStatus.created,
        created_at=now,
        updated_at=now,
        created_by=user.id,
        updated_by=user.id,
    )
    for item in payload.items:
        order.items.append(
            OrderItem(
                product_id=item.product_id,
                variant_id=item.variant_id,
                quantity=item.quantity,
                unit_price=item.unit_price,
                created_at=now,
            )
        )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.patch("/{order_id}", response_model=OrderResponse)
def update_order(
    order_id: uuid.UUID,
    payload: OrderUpdate,
    db: Session = Depends(get_db),
    admin: AuthUser = Depends(require_admin),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if payload.status is not None:
        order.status = payload.status

    order.updated_at = datetime.now(timezone.utc)
    order.updated_by = admin.id
    db.commit()
    db.refresh(order)
    return order


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_order(
    order_id: uuid.UUID,
    db: Session = Depends(get_db),
    user: AuthUser = Depends(get_current_user),
):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if user.role.value != "admin" and order.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    order.status = OrderStatus.cancelled
    order.updated_at = datetime.now(timezone.utc)
    order.updated_by = user.id
    db.commit()
