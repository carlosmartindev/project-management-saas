from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.time_utils import ensure_utc
from app.models.subscription import Subscription, SubscriptionPlan, SubscriptionStatus
from app.models.user import User
from app.schemas.subscription import SubscribeRequest, SubscriptionRead

router = APIRouter(prefix="/api/v1/subscriptions", tags=["subscriptions"])

# Tarjeta de prueba que simula un pago EXITOSO. Cualquier otro número de 16
# dígitos simula un pago RECHAZADO (igual que el "4242..." de Stripe test mode).
MOCK_SUCCESS_CARD = "4242424242424242"


@router.get("/me", response_model=SubscriptionRead | None)
def get_my_subscription(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> Subscription | None:
    sub = user.subscription
    if (
        sub
        and sub.status == SubscriptionStatus.ACTIVE
        and sub.end_date
        and ensure_utc(sub.end_date) < datetime.now(timezone.utc)
    ):
        sub.status = SubscriptionStatus.EXPIRED
        db.commit()
        db.refresh(sub)
    return sub


@router.post("/subscribe", response_model=SubscriptionRead)
def subscribe(
    payload: SubscribeRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Subscription:
    if payload.card_number != MOCK_SUCCESS_CARD:
        raise HTTPException(
            status_code=402, detail="Pago rechazado. Verifica los datos de la tarjeta."
        )

    start = datetime.now(timezone.utc)
    days = 30 if payload.plan == SubscriptionPlan.MONTHLY else 365
    end = start + timedelta(days=days)

    sub = user.subscription
    if sub is None:
        sub = Subscription(user_id=user.id)
        db.add(sub)

    sub.plan = payload.plan
    sub.status = SubscriptionStatus.ACTIVE
    sub.start_date = start
    sub.end_date = end
    db.commit()
    db.refresh(sub)
    return sub


@router.post("/cancel", response_model=SubscriptionRead)
def cancel(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> Subscription:
    sub = user.subscription
    if sub is None or sub.status != SubscriptionStatus.ACTIVE:
        raise HTTPException(status_code=400, detail="No tienes una suscripción activa para cancelar")

    sub.status = SubscriptionStatus.CANCELLED
    db.commit()
    db.refresh(sub)
    return sub


@router.post("/mock-expire", response_model=SubscriptionRead)
def mock_expire(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
) -> Subscription:
    """
    Endpoint de UTILERÍA (solo testing/demo): expira intencionalmente la
    suscripción del usuario logueado, para poder probar en vivo el bloqueo
    de creación de proyectos/tareas sin esperar 30 días.
    """
    sub = user.subscription
    if sub is None:
        raise HTTPException(status_code=400, detail="El usuario no tiene ninguna suscripción")

    sub.status = SubscriptionStatus.EXPIRED
    sub.end_date = datetime.now(timezone.utc) - timedelta(seconds=1)
    db.commit()
    db.refresh(sub)
    return sub
