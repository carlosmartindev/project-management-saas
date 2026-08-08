from datetime import datetime, timezone


def ensure_utc(dt: datetime) -> datetime:
    """
    Normaliza un datetime a timezone-aware (UTC).

    Algunos backends de BD (notablemente SQLite, usado en los tests) no
    preservan la zona horaria en columnas DateTime(timezone=True): el valor
    vuelve "naive" al leerlo. Esta función asume que un datetime naive
    representa UTC y le agrega el tzinfo correspondiente, para poder
    compararlo de forma segura contra datetime.now(timezone.utc).
    """
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt
