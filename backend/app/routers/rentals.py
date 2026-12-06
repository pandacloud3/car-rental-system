from fastapi import APIRouter, Depends, status
from app.dependencies import get_rental_service
from app.schemas.dto import (
    QuoteRequest,
    QuoteResponse,
    RentalCreate,
    RentalOut,
    RentalReturnRequest,
)
from app.services.rental_service import RentalService

router = APIRouter(prefix="/api/v1/rentals", tags=["Rentals"])


@router.get("", response_model=list[RentalOut])
def list_rentals(service: RentalService = Depends(get_rental_service)):
    return service.list_rentals()


@router.post("/quote", response_model=QuoteResponse)
def calculate_quote(
    data: QuoteRequest,
    service: RentalService = Depends(get_rental_service),
):
    return service.calculate_quote(
        data.car_id, data.issue_date, data.expected_return_date
    )


@router.post("", response_model=RentalOut, status_code=status.HTTP_201_CREATED)
def create_rental(
    data: RentalCreate,
    service: RentalService = Depends(get_rental_service),
):
    return service.create_rental(
        data.client_id, data.car_id, data.issue_date, data.expected_return_date
    )


@router.post("/{rental_id}/return", response_model=RentalOut)
@router.post("/{rental_id}/return", response_model=RentalOut)
def return_car(
    rental_id: int,
    data: RentalReturnRequest,
    service: RentalService = Depends(get_rental_service),
):
    return service.return_car(
        rental_id,
        data.actual_return_date,
        data.damage_fines,
        data.send_to_repair,
    )
