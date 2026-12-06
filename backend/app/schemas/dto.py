from datetime import date, datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class CarBase(BaseModel):
    brand: str = Field(..., min_length=1, max_length=100)
    model: str = Field(..., min_length=1, max_length=100)
    car_type: str = Field(..., min_length=1, max_length=50)
    year: int = Field(..., ge=1990, le=2030)
    car_value: Decimal = Field(..., gt=0)
    daily_rate: Decimal = Field(..., gt=0)
    deposit_amount: Decimal = Field(..., ge=0)
    is_available: bool = True
    image_url: Optional[str] = None


class CarCreate(CarBase):
    pass


class CarUpdate(BaseModel):
    brand: Optional[str] = None
    model: Optional[str] = None
    car_type: Optional[str] = None
    year: Optional[int] = Field(None, ge=1990, le=2030)
    car_value: Optional[Decimal] = Field(None, gt=0)
    daily_rate: Optional[Decimal] = Field(None, gt=0)
    deposit_amount: Optional[Decimal] = Field(None, ge=0)
    is_available: Optional[bool] = None
    image_url: Optional[str] = None


class CarOut(CarBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ClientCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    address: str = Field(..., min_length=3, max_length=255)
    phone: str = Field(..., min_length=6, max_length=30)


class ClientOut(ClientCreate):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class FineInput(BaseModel):
    reason: str = Field(..., min_length=2, max_length=255)
    amount: Decimal = Field(..., gt=0)


class FineOut(FineInput):
    id: int
    rental_id: int
    model_config = ConfigDict(from_attributes=True)


class QuoteRequest(BaseModel):
    car_id: int
    issue_date: date
    expected_return_date: date


class QuoteResponse(BaseModel):
    car_id: int
    days: int
    pricing_strategy: str
    daily_rate: Decimal
    base_cost: Decimal
    deposit_amount: Decimal
    total_with_deposit: Decimal


class RentalCreate(BaseModel):
    client_id: int
    car_id: int
    issue_date: date
    expected_return_date: date


class RentalReturnRequest(BaseModel):
    actual_return_date: date
    damage_fines: list[FineInput] = []
    send_to_repair: bool = False


class RentalOut(BaseModel):
    id: int
    car_id: int
    client_id: int
    issue_date: date
    expected_return_date: date
    actual_return_date: Optional[date] = None
    deposit_paid: Decimal
    deposit_returned: bool
    base_cost: Decimal
    total_cost: Decimal
    status: str
    car: Optional[CarOut] = None
    client: Optional[ClientOut] = None
    fines: list[FineOut] = []
    model_config = ConfigDict(from_attributes=True)
