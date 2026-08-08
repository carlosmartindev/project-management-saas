from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator

from app.models.subscription import SubscriptionPlan, SubscriptionStatus


class SubscribeRequest(BaseModel):
    plan: SubscriptionPlan
    card_number: str
    card_expiry: str  # formato MM/AA
    card_cvc: str

    @field_validator("card_number")
    @classmethod
    def validate_card_number(cls, v: str) -> str:
        digits = v.replace(" ", "")
        if not digits.isdigit() or len(digits) != 16:
            raise ValueError("El número de tarjeta debe tener 16 dígitos")
        return digits

    @field_validator("card_cvc")
    @classmethod
    def validate_cvc(cls, v: str) -> str:
        if not v.isdigit() or len(v) not in (3, 4):
            raise ValueError("El CVC debe tener 3 o 4 dígitos")
        return v


class SubscriptionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    plan: SubscriptionPlan
    status: SubscriptionStatus
    start_date: datetime | None
    end_date: datetime | None
