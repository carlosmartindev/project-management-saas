from pydantic import BaseModel


class WeatherResponse(BaseModel):
    city: str
    temperature_c: float
    description: str
    humidity: int
    icon: str
