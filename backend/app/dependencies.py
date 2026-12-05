from fastapi import Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.repositories.sqlalchemy_repos import (
    SqlAlchemyCarRepository,
    SqlAlchemyClientRepository,
    SqlAlchemyRentalRepository,
)
from app.services.rental_service import RentalService


def get_rental_service(db: Session = Depends(get_db)) -> RentalService:
    """Фабрика залежностей для впровадження репозиторіїв у RentalService."""
    car_repo = SqlAlchemyCarRepository(db)
    client_repo = SqlAlchemyClientRepository(db)
    rental_repo = SqlAlchemyRentalRepository(db)
    return RentalService(
        car_repo=car_repo,
        client_repo=client_repo,
        rental_repo=rental_repo,
    )
