import httpx
from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.config import settings
from app.core.deps import require_active_subscription
from app.models.user import User
from app.schemas.weather import WeatherResponse

router = APIRouter(prefix="/api/v1/weather", tags=["weather"])


@router.get("", response_model=WeatherResponse)
async def get_weather(
    city: str = Query(default="Mexico City"),
    user: User = Depends(require_active_subscription),
) -> WeatherResponse:
    """
    Widget del dashboard visible SOLO para usuarios con suscripción activa
    (protegido por require_active_subscription -> 402 si no aplica).
    """
    if not settings.openweather_api_key:
        raise HTTPException(
            status_code=503, detail="OPENWEATHER_API_KEY no configurada en el backend"
        )

    params = {
        "q": city,
        "appid": settings.openweather_api_key,
        "units": "metric",
        "lang": "es",
    }
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(f"{settings.openweather_base_url}/weather", params=params)

    if response.status_code != 200:
        raise HTTPException(status_code=502, detail="No se pudo obtener el clima en este momento")

    data = response.json()
    return WeatherResponse(
        city=data.get("name", city),
        temperature_c=data["main"]["temp"],
        description=data["weather"][0]["description"],
        humidity=data["main"]["humidity"],
        icon=data["weather"][0]["icon"],
    )
