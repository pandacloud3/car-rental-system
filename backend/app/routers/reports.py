from fastapi import APIRouter, Depends
from app.dependencies import get_rental_service
from app.services.rental_service import RentalService

router = APIRouter(prefix="/api/v1/reports", tags=["Reports"])


@router.get("/occupancy")
def get_occupancy_report(service: RentalService = Depends(get_rental_service)):
    return service.generate_report("occupancy")


@router.get("/financial")
def get_financial_report(service: RentalService = Depends(get_rental_service)):
    return service.generate_report("financial")
