from fastapi import APIRouter, Depends, status
from app.dependencies import get_rental_service
from app.schemas.dto import ClientCreate, ClientOut, RentalOut
from app.services.rental_service import RentalService

router = APIRouter(prefix="/api/v1/clients", tags=["Clients"])


@router.get("", response_model=list[ClientOut])
def list_clients(service: RentalService = Depends(get_rental_service)):
    return service.list_clients()


@router.post("", response_model=ClientOut, status_code=status.HTTP_201_CREATED)
def register_client(
    data: ClientCreate,
    service: RentalService = Depends(get_rental_service),
):
    return service.register_client(data)


@router.get("/{client_id}/rentals", response_model=list[RentalOut])
def get_client_rentals(
    client_id: int,
    service: RentalService = Depends(get_rental_service),
):
    return service.get_client_rentals(client_id)
