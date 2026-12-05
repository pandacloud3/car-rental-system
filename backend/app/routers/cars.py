from typing import Optional
from fastapi import APIRouter, Depends, Response, status
from app.dependencies import get_rental_service
from app.schemas.dto import CarCreate, CarOut, CarUpdate
from app.services.rental_service import RentalService

router = APIRouter(prefix="/api/v1/cars", tags=["Cars"])


@router.get("", response_model=list[CarOut])
def list_cars(
    car_type: Optional[str] = None,
    brand: Optional[str] = None,
    available: Optional[bool] = None,
    sort_by: Optional[str] = None,
    service: RentalService = Depends(get_rental_service),
):
    return service.list_cars(car_type, brand, available, sort_by)


@router.get("/{car_id}", response_model=CarOut)
def get_car(car_id: int, service: RentalService = Depends(get_rental_service)):
    return service.get_car(car_id)


@router.post("", response_model=CarOut, status_code=status.HTTP_201_CREATED)
def create_car(data: CarCreate, service: RentalService = Depends(get_rental_service)):
    return service.create_car(data)


@router.patch("/{car_id}", response_model=CarOut)
def update_car(
    car_id: int,
    data: CarUpdate,
    service: RentalService = Depends(get_rental_service),
):
    return service.update_car(car_id, data)


@router.delete("/{car_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_car(car_id: int, service: RentalService = Depends(get_rental_service)):
    service.delete_car(car_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
