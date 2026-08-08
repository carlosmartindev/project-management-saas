from datetime import datetime, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_access_token
from app.core.time_utils import ensure_utc
from app.models.subscription import Subscription, SubscriptionStatus
from app.models.user import User, UserRole

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudo validar las credenciales",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    user_id = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    user = db.get(User, int(user_id))
    if user is None:
        raise credentials_exception
    return user


def get_current_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Requiere permisos de administrador")
    return user


def _sync_subscription_status(sub: Subscription | None, db: Session) -> Subscription | None:
    """Verifica en tiempo real si la suscripción venció y la marca como 'expired'."""
    if sub is None:
        return None
    if (
        sub.status == SubscriptionStatus.ACTIVE
        and sub.end_date is not None
        and ensure_utc(sub.end_date) < datetime.now(timezone.utc)
    ):
        sub.status = SubscriptionStatus.EXPIRED
        db.add(sub)
        db.commit()
        db.refresh(sub)
    return sub


def require_active_subscription(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> User:
    """
    Dependencia a usar en cualquier endpoint que requiera plan Pro activo
    (crear/editar proyectos y tareas). Devuelve 402 Payment Required si no
    hay suscripción activa, para que el frontend distinga este caso de un 401/403.
    """
    sub = _sync_subscription_status(user.subscription, db)
    if sub is None or sub.status != SubscriptionStatus.ACTIVE:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Esta acción requiere una suscripción activa. Actualiza tu plan para continuar.",
        )
    return user
